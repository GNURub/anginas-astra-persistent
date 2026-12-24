"""Simulación de conformaciones de moléculas pequeñas aisladas.

No se proporciona una diana biológica. Energías relativas solo dentro de
la misma estructura con la misma estereoquímica, protonación y carga.
"""
import csv
import json
import math
from pathlib import Path

import numpy as np
from rdkit import Chem, rdBase
from rdkit.Chem import AllChem, rdMolDescriptors

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "datos"
MOLECULES = {
    3672: ("ibu", "Ibuprofeno", "Una configuración S como ejemplo de la molécula quiral."),
    1983: ("par", "Paracetamol", "Molécula neutra."),
    3394: ("flu", "Flurbiprofeno", "Una configuración S como ejemplo de la molécula quiral."),
    12555: ("ben", "Bencidamina", "Se modela la base libre. La pastilla contiene hidrocloruro de bencidamina."),
    2683: ("cet", "Cetilpiridinio", "Catión sin el cloruro que lo acompaña en la pastilla."),
    14759: ("amc", "Amilmetacresol", "Molécula neutra."),
    15684: ("dcb", "Alcohol 2,4-diclorobencílico", "Molécula neutra."),
    156391: ("nap", "Naproxeno", "Ácido libre en su configuración S. El ejemplo de España contiene naproxeno sódico."),
    2244: ("aas", "Ácido acetilsalicílico", "Molécula neutra."),
    2132: ("amb", "Ambroxol", "Ejemplo de la base libre en forma trans. La pastilla contiene hidrocloruro de ambroxol."),
    9552079: ("chx", "Clorhexidina", "Representación neutra de PubChem. No incluye los contraiones de las sales de las pastillas y los espráis ni predice la forma presente en la saliva."),
    3676: ("lid", "Lidocaína", "Base libre del anestésico local. Algunas presentaciones contienen el hidrocloruro."),
    2337: ("bzo", "Benzocaína", "Forma neutra del anestésico local."),
    10114: ("eno", "Enoxolona", "Ácido glicirretínico con la estereoquímica de PubChem."),
    54670067: ("asc", "Ácido ascórbico", "Forma ácida de la vitamina C. Algunas pastillas también contienen ascorbato de sodio."),
    5054: ("res", "Resorcinol", "Molécula neutra. Es uno de los componentes de la solución bucofaríngea."),
    5411: ("tet", "Tetracaína", "Base libre del anestésico local. La solución española contiene el hidrocloruro."),
    5743: ("dex", "Dexametasona", "Corticoide de la solución combinada. La estructura aislada no describe la mezcla."),
}
BATCH_SIZE = 64
SEEDS = (8339, 49157)


def molecule(record):
    mol = Chem.MolFromSmiles(record["SMILES"])
    if record["CID"] == 2132:
        # La conectividad de PubChem no fija la orientación del anillo.
        # Elegimos una relación trans en los carbonos sustituidos 1 y 4.
        example = Chem.MolFromSmiles("O[C@H]1CC[C@H](NCC2=C(C(=CC(=C2)Br)Br)N)CC1")
        assert Chem.MolToSmiles(example, isomericSmiles=False) == Chem.MolToSmiles(mol, isomericSmiles=False)
        mol = example
    assert rdMolDescriptors.CalcMolFormula(mol) == record["MolecularFormula"]
    # Evitar que los reinicios mezclen dos enantiómeros distintos.
    for index, name in Chem.FindMolChiralCenters(mol, includeUnassigned=True):
        if name == "?":
            assert record["CID"] in (3672, 3394)
            atom = mol.GetAtomWithIdx(index)
            atom.SetChiralTag(Chem.ChiralType.CHI_TETRAHEDRAL_CCW)
            Chem.AssignStereochemistry(mol, cleanIt=True, force=True)
            if atom.GetProp("_CIPCode") != "S":
                atom.InvertChirality()
            Chem.AssignStereochemistry(mol, cleanIt=True, force=True)
        expected = "S" if record["CID"] in (3672, 3394, 156391) else name
        assert expected != "?" and mol.GetAtomWithIdx(index).GetProp("_CIPCode") == expected
    assert AllChem.MMFFHasAllMoleculeParams(Chem.AddHs(mol))
    return mol


def rotate_principal_axes(points, n_heavy):
    centred = points - points[:n_heavy].mean(axis=0)
    _, _, rot = np.linalg.svd(centred[:n_heavy], full_matrices=False)
    for row in rot[:2]:
        if row[np.argmax(np.abs(row))] < 0:
            row *= -1
    rot[2] = np.cross(rot[0], rot[1])
    return centred @ rot.T


def align_to(ref, points, n_heavy):
    a = points - points[:n_heavy].mean(axis=0)
    u, _, vt = np.linalg.svd(a[:n_heavy].T @ ref[:n_heavy])
    if np.linalg.det(u @ vt) < 0:
        u[:, -1] *= -1
    return a @ (u @ vt)


def simulate(record, audit):
    cid = record["CID"]
    tag, name, note = MOLECULES[cid]
    base = molecule(record)
    mol = Chem.AddHs(base)
    na = base.GetNumAtoms()
    raw, n_good, best = [], 0, []
    for seed in SEEDS:
        params = AllChem.ETKDGv3()
        params.randomSeed = seed
        params.numThreads = 1
        params.pruneRmsThresh = -1
        mol.RemoveAllConformers()
        ids = list(AllChem.EmbedMultipleConfs(mol, numConfs=BATCH_SIZE, params=params))
        results = AllChem.MMFFOptimizeMoleculeConfs(
            mol, numThreads=1, maxIters=2000, mmffVariant="MMFF94s")
        assert len(results) == len(ids)
        best_seed = math.inf
        for conf, (flag, energy) in zip(ids, results):
            coords = mol.GetConformer(conf).GetPositions().copy()
            assert np.isfinite(coords).all() and math.isfinite(energy)
            if flag == 0:
                n_good += 1
                best_seed = min(energy, best_seed)
            raw.append((energy, seed, conf, flag, coords))
        best.append(best_seed)
    valid = sorted((entry for entry in raw if entry[3] == 0), key=lambda v: v[:3])
    assert len(valid) >= 1 and np.isfinite(best).all()
    low = valid[0][0]
    for energy, seed, num, flag, _ in raw:
        audit.writerow([tag, cid, seed, num, flag, f"{energy:.8f}", f"{energy-low:.8f}" if flag == 0 else ""])
    # Separar los ejemplos por energía para que las imágenes no repitan
    # mínimos simétricos. La alineación incluye solo átomos no H.
    # No es un inventario de mínimos únicos ni una distribución de Boltzmann.
    reference = rotate_principal_axes(valid[0][4], na)
    examples = []
    for energy, seed, num, _, positions in valid:
        if examples and energy-low-examples[-1]["delta"] < 0.05:
            continue
        p = align_to(reference, positions, na)
        examples.append(dict(delta=round(energy-low, 4), xyz=p.round(4).tolist(),
                             seed=seed, num=num))
        if len(examples) >= 4:
            break
    print(name, "convergieron", n_good, "/", len(raw), "ejemplos", len(examples),
          "distancia entre mínimos por semilla", round(abs(best[0]-best[1]), 5), flush=True)
    return dict(id=tag, cid=cid, name=name, note=note, smiles=Chem.MolToSmiles(base),
                formula=record["MolecularFormula"], charge=Chem.GetFormalCharge(mol),
                attempted=BATCH_SIZE*len(SEEDS), embedded=len(raw), converged=n_good,
                gap=round(abs(best[0]-best[1]), 6), minE=round(low, 6),
                elements=[a.GetSymbol() for a in mol.GetAtoms()],
                bonds=[[b.GetBeginAtomIdx(), b.GetEndAtomIdx(), b.GetBondTypeAsDouble()] for b in mol.GetBonds()],
                frames=examples)


if __name__ == "__main__":
    records = {x["CID"]: x for x in json.loads((DATA/"pubchem.json").read_text())}
    assert set(records) == set(MOLECULES)
    with (DATA/"energias.csv").open("w", newline="") as output:
        writer = csv.writer(output)
        writer.writerow(["id", "PubChem_CID", "semilla", "inicio", "estado_MMFF_0_convergente",
                         "energia_kcal_mol", "delta_kcal_mol_misma_molecula"])
        results = [simulate(records[cid], writer) for cid in MOLECULES]
    payload = {"rdkit":rdBase.rdkitVersion, "seeds": SEEDS, "size": BATCH_SIZE, "molecules":results}
    (DATA/"conformaciones.json").write_text(json.dumps(payload, ensure_ascii=False, separators=(",",":"))+"\n")
