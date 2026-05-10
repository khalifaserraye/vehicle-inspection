#!/usr/bin/env python3
"""
Génère un fichier flex.xlsm de démonstration pour l'application InspectAuto.
Usage : python3 generate_sample.py
"""

try:
    import openpyxl
except ImportError:
    print("Installation de openpyxl...")
    import subprocess, sys
    subprocess.check_call([sys.executable, "-m", "pip", "install", "openpyxl", "--break-system-packages"])
    import openpyxl

from openpyxl import Workbook

wb = Workbook()
ws = wb.active
ws.title = "Véhicules interdits"

# En-têtes
headers = ["Marque", "Modele", "Immatriculation"]
for col, header in enumerate(headers, 1):
    cell = ws.cell(row=1, column=col, value=header)
    cell.font = openpyxl.styles.Font(bold=True)
    cell.fill = openpyxl.styles.PatternFill("solid", fgColor="1E3A5F")
    cell.font = openpyxl.styles.Font(bold=True, color="FFFFFF")

# Données de démonstration
vehicles = [
    ("TOYOTA",   "AVENSIS",   "CP-157-MF"),
    ("RENAULT",  "KANGOO",    "HD-796-KH"),
    ("RENAULT",  "KANGOO",    "HD-998-GR"),
    ("PEUGEOT",  "308",       "AB-123-CD"),
    ("CITROEN",  "C3",        "EF-456-GH"),
    ("VOLKSWAGEN","GOLF",     "IJ-789-KL"),
    ("BMW",      "SERIE 3",   "MN-012-OP"),
    ("MERCEDES", "CLASSE A",  "QR-345-ST"),
    ("FORD",     "FOCUS",     "UV-678-WX"),
    ("AUDI",     "A4",        "YZ-901-AB"),
    ("NISSAN",   "QASHQAI",   "BC-234-DE"),
    ("HYUNDAI",  "TUCSON",    "FG-567-HI"),
]

for row_idx, (marque, modele, immat) in enumerate(vehicles, 2):
    ws.cell(row=row_idx, column=1, value=marque)
    ws.cell(row=row_idx, column=2, value=modele)
    ws.cell(row=row_idx, column=3, value=immat)

# Largeurs colonnes
ws.column_dimensions['A'].width = 18
ws.column_dimensions['B'].width = 20
ws.column_dimensions['C'].width = 18

# Sauvegarde (en .xlsx car openpyxl ne supporte pas .xlsm nativement sans macros)
output = "flex.xlsm"
wb.save(output)
print(f"✅ Fichier '{output}' généré avec {len(vehicles)} véhicules.")
print("   Placez ce fichier dans le dossier backend/uploads/ pour le charger au démarrage.")
print("   Ou uploadez-le via l'interface web (onglet 'Gestion Excel').")
