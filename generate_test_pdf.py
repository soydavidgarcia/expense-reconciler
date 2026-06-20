import os
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import letter

def create_pdf():
    os.makedirs('test-files', exist_ok=True)
    pdf_path = 'test-files/estado_cuenta_banamex.pdf'
    c = canvas.Canvas(pdf_path, pagesize=letter)
    
    # Draw header text
    c.setFont("Helvetica-Bold", 14)
    c.drawString(60, 750, "BANAMEX - Estado de Cuenta de Tarjeta de Crédito")
    c.setFont("Helvetica", 10)
    c.drawString(60, 735, "Tarjeta Titular: 5491380223594665 - DAVID GARCIA GONZALEZ")
    c.drawString(60, 720, "Periodo: 13-mar-2026 al 10-abr-2026")
    
    y = 680
    lines = [
        "13-mar-2026 */*CHOPO EXPRESS WEB LM $2,067.00 $0.00 $689.00 3 de 3",
        "29-mar-2026 MERPAGO*MERCADOLIBRE MAG 2105031W3MX $1,040.15 $693.43 $346.72 1 de 3",
        "09-abr-2026 MERCADO PAGO MAG 2105031W3 $1,331.00 $887.33 $443.67 1 de 3",
        "14-mar-2026 17-mar-2026 UBR* PENDING.UBER.COM AMSTERDAM NL + $99.93",
        "14-mar-2026 17-mar-2026 UBER * EATS PENDING AMSTERDAM NL + $300.16",
        "14-mar-2026 17-mar-2026 UBER *EATS AMSTERDAM NL + $19.52",
        "14-mar-2026 17-mar-2026 TEXAS ROADHOUSE OTS 191030AV8MX + $1,334.30",
        "14-mar-2026 17-mar-2026 METROTAP STC 670419QY1MX + $5.00",
        "15-mar-2026 17-mar-2026 METROTAP STC 670419QY1MX + $5.00",
        "16-mar-2026 17-mar-2026 TAQUILLA LAS ESTACAS 3 MES 060331L21MX + $1,200.00",
        "18-mar-2026 19-mar-2026 FARM SIMI 1839 FSI 970908ML5 + $280.50",
        "22-mar-2026 23-mar-2026 MERPAGO*BENANDFRANK 001 de 003 + $993.33",
        "22-mar-2026 23-mar-2026 ALIM MASC HANPER XAXX010101000MX + $650.00",
        "22-mar-2026 23-mar-2026 MERPAGO*BENANDFRANK LGA 1506234A7MX + $150.00",
        "22-mar-2026 23-mar-2026 MERPAGO*BENANDFRANK LGA 1506234A7MX + $3,280.00",
        "22-mar-2026 MERPAGO*BENANDFRANK MAG 2105031W3MX $2,980.00 $1,986.67 $993.33 1 de 3",
        "28-mar-2026 30-mar-2026 TACOS EL GUERO NAAJ640529V45 + $102.00",
        "28-mar-2026 30-mar-2026 AMBERES 1 MAOJ690319HH3MX + $300.00",
        "29-mar-2026 30-mar-2026 STR*BAKERSVILLE ESPERA SPM 1410037E8MX + $194.00",
        "29-mar-2026 30-mar-2026 GREENGRASS TEPEYAC GPR140423ID2MX + $214.00",
        "30-mar-2026 31-mar-2026 SU ABONO... - $31,044.40",
        "31-mar-2026 01-abr-2026 ESPERANZA DIAZ MORAN BBO 200807PWA + $140.00",
        "31-mar-2026 06-abr-2026 REST ATARANTADOS ROMA CAM 200302U83MX + $457.60",
        "01-abr-2026 06-abr-2026 FUNNY LOVE MORM840413LR8 + $240.00",
        "01-abr-2026 06-abr-2026 SUMESA LONDRES CCF121101KQ4MX + $191.51",
        "02-abr-2026 06-abr-2026 UBER * EATS PENDING AMSTERDAM NL + $251.01",
        "02-abr-2026 06-abr-2026 UBER *EATS AMSTERDAM NL + $14.46",
        "03-abr-2026 06-abr-2026 UBER UPM 200220LK5MX + $39.94",
        "03-abr-2026 06-abr-2026 OSTIONERIA LA RIVERA JEAD7704073CAMX + $750.00",
        "04-abr-2026 06-abr-2026 UBER * EATS PENDING AMSTERDAM NL + $292.78",
        "04-abr-2026 06-abr-2026 UBER *EATS AMSTERDAM NL + $14.64",
        "07-abr-2026 08-abr-2026 PAYPAL *GETJUSTOMEX OPM 150323DI1MX + $279.00",
        "08-abr-2026 09-abr-2026 GASOL COGASA 36 MIT 2 CGP 970522EE4MX + $1,166.99"
    ]
    
    c.setFont("Courier", 9)
    for line in lines:
        c.drawString(50, y, line)
        y -= 16
        if y < 50:
            c.showPage()
            # Redraw page header on page 2
            c.setFont("Helvetica-Bold", 10)
            c.drawString(60, 750, "BANAMEX - Estado de Cuenta de Tarjeta de Crédito (Continuación)")
            c.setFont("Courier", 9)
            y = 710
            
    c.save()
    print("PDF generated successfully.")

if __name__ == '__main__':
    create_pdf()
