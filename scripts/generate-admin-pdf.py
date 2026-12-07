from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import PageBreak, Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle


ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / 'output' / 'pdf' / 'avance-4-mapa-panel-administrativo.pdf'

INK = colors.HexColor('#20263a')
ACCENT = colors.HexColor('#5554c8')
ACCENT_LIGHT = colors.HexColor('#efefff')
MUTED = colors.HexColor('#667085')
LINE = colors.HexColor('#d9dee7')
PALE = colors.HexColor('#f5f6f8')
GREEN = colors.HexColor('#e8f5ef')
AMBER = colors.HexColor('#fff4dc')

styles = getSampleStyleSheet()
styles.add(ParagraphStyle(name='DocTitle', parent=styles['Title'], fontName='Helvetica-Bold', fontSize=24, leading=28, textColor=INK, alignment=TA_LEFT, spaceAfter=8))
styles.add(ParagraphStyle(name='DocLead', parent=styles['BodyText'], fontName='Helvetica', fontSize=10.5, leading=15, textColor=MUTED, spaceAfter=8))
styles.add(ParagraphStyle(name='Section', parent=styles['Heading2'], fontName='Helvetica-Bold', fontSize=15, leading=19, textColor=INK, spaceBefore=2, spaceAfter=10))
styles.add(ParagraphStyle(name='Subsection', parent=styles['Heading3'], fontName='Helvetica-Bold', fontSize=10, leading=13, textColor=INK, spaceBefore=5, spaceAfter=4))
styles.add(ParagraphStyle(name='Cell', parent=styles['BodyText'], fontName='Helvetica', fontSize=8.3, leading=11, textColor=INK))
styles.add(ParagraphStyle(name='CellSmall', parent=styles['BodyText'], fontName='Helvetica', fontSize=7.5, leading=9.5, textColor=MUTED))
styles.add(ParagraphStyle(name='CellBold', parent=styles['BodyText'], fontName='Helvetica-Bold', fontSize=8.3, leading=11, textColor=INK))
styles.add(ParagraphStyle(name='CellHeader', parent=styles['BodyText'], fontName='Helvetica-Bold', fontSize=8.3, leading=11, textColor=colors.white))
styles.add(ParagraphStyle(name='MapTitle', parent=styles['BodyText'], fontName='Helvetica-Bold', fontSize=9.2, leading=12, textColor=INK, alignment=TA_CENTER))
styles.add(ParagraphStyle(name='MapPath', parent=styles['BodyText'], fontName='Helvetica', fontSize=7.5, leading=10, textColor=MUTED, alignment=TA_CENTER))
styles.add(ParagraphStyle(name='MapArrow', parent=styles['BodyText'], fontName='Helvetica-Bold', fontSize=18, leading=20, textColor=ACCENT, alignment=TA_CENTER))
styles.add(ParagraphStyle(name='Callout', parent=styles['BodyText'], fontName='Helvetica', fontSize=9, leading=13, textColor=INK))
styles.add(ParagraphStyle(name='Footer', parent=styles['BodyText'], fontName='Helvetica', fontSize=7.5, leading=9, textColor=MUTED))
styles.add(ParagraphStyle(name='CenterCell', parent=styles['Cell'], alignment=TA_CENTER))


def P(text, style='Cell'):
    return Paragraph(text, styles[style])


def draw_footer(canvas, doc):
    canvas.saveState()
    width, _ = landscape(A4)
    canvas.setStrokeColor(LINE)
    canvas.setLineWidth(.6)
    canvas.line(18 * mm, 14 * mm, width - 18 * mm, 14 * mm)
    canvas.setFont('Helvetica', 7.5)
    canvas.setFillColor(MUTED)
    canvas.drawString(18 * mm, 9 * mm, 'Avance 4 - Panel administrativo de videojuegos')
    canvas.drawRightString(width - 18 * mm, 9 * mm, f'Página {doc.page}')
    canvas.restoreState()


doc = SimpleDocTemplate(
    str(OUTPUT), pagesize=landscape(A4),
    leftMargin=18 * mm, rightMargin=18 * mm,
    topMargin=16 * mm, bottomMargin=21 * mm,
    title='Mapa del panel administrativo - Avance 4',
    author='Proyecto Tienda Digital de Videojuegos',
    subject='Pantallas, casos de uso y permisos del panel administrativo',
)
story = []

# Page one: screen map.
story.append(P('Mapa del panel administrativo', 'DocTitle'))
story.append(P('Avance 4 - Aplicación interna para operar el catálogo, las keys digitales y las órdenes.', 'DocLead'))
story.append(Spacer(1, 3 * mm))

entry = Table([
    [P('<b>Entrada</b><br/>Iniciar sesión', 'MapTitle'), P('>', 'MapArrow'), P('<b>Panel protegido</b><br/>Navegación común y acceso de administrador', 'MapTitle')],
], colWidths=[210, 36, 492], rowHeights=[48])
entry.setStyle(TableStyle([
    ('BACKGROUND', (0, 0), (0, 0), ACCENT_LIGHT), ('BACKGROUND', (2, 0), (2, 0), PALE),
    ('BOX', (0, 0), (0, 0), .8, LINE), ('BOX', (2, 0), (2, 0), .8, LINE),
    ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'), ('LEFTPADDING', (0, 0), (-1, -1), 10), ('RIGHTPADDING', (0, 0), (-1, -1), 10),
]))
story.append(entry)
story.append(Spacer(1, 5 * mm))
story.append(P('Pantallas disponibles', 'Section'))

map_cards = [
    ('Resumen', '/', 'Órdenes, ventas, stock bajo y más vendidos'),
    ('Productos', '/productos', 'Listado, detalle, alta, edición y activación'),
    ('Categorías', '/categorias', 'Crear, renombrar y eliminar'),
    ('Géneros', '/generos', 'Crear, renombrar y eliminar'),
    ('Inventario', '/inventario', 'Ajustar keys y consultar movimientos'),
    ('Órdenes', '/ordenes', 'Filtrar órdenes y abrir su detalle'),
]
cards = []
for title, route, description in map_cards:
    cards.append(P(f'<b>{title}</b><br/><font color="#5554c8">{route}</font><br/>{description}', 'MapPath'))
rows = [[cards[0], cards[1], cards[2]], [cards[3], cards[4], cards[5]]]
map_table = Table(rows, colWidths=[246] * 3, rowHeights=[82, 82])
map_table.setStyle(TableStyle([
    ('BACKGROUND', (0, 0), (-1, -1), colors.white),
    ('BOX', (0, 0), (-1, -1), .8, LINE), ('INNERGRID', (0, 0), (-1, -1), .6, LINE),
    ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'), ('LEFTPADDING', (0, 0), (-1, -1), 13), ('RIGHTPADDING', (0, 0), (-1, -1), 13),
    ('TOPPADDING', (0, 0), (-1, -1), 10), ('BOTTOMPADDING', (0, 0), (-1, -1), 10),
]))
story.append(map_table)
story.append(Spacer(1, 4 * mm))
extra = Table([
    [P('<b>Rutas de producto</b><br/><font color="#5554c8">/productos/nuevo · /productos/:id · /productos/:id/editar</font>', 'Cell'),
     P('<b>Detalle de orden</b><br/><font color="#5554c8">/ordenes/:id</font>', 'Cell'),
     P('<b>Ruta desconocida</b><br/>Muestra una pantalla 404 con regreso al resumen.', 'Cell')]
], colWidths=[248, 190, 300])
extra.setStyle(TableStyle([
    ('BACKGROUND', (0, 0), (-1, -1), PALE), ('BOX', (0, 0), (-1, -1), .6, LINE), ('INNERGRID', (0, 0), (-1, -1), .6, LINE),
    ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'), ('LEFTPADDING', (0, 0), (-1, -1), 11), ('RIGHTPADDING', (0, 0), (-1, -1), 11),
    ('TOPPADDING', (0, 0), (-1, -1), 10), ('BOTTOMPADDING', (0, 0), (-1, -1), 10),
]))
story.append(extra)
story.append(Spacer(1, 4 * mm))
story.append(P('Las pantallas protegidas comparten navegación y requieren un JWT vigente con rol ADMINISTRADOR. Si el servicio vence la sesión, el panel la cierra y vuelve al acceso.', 'CellSmall'))

# Page two: use-case mapping.
story.append(PageBreak())
story.append(P('Casos de uso del backoffice', 'DocTitle'))
story.append(P('La tabla relaciona cada necesidad del catálogo con el lugar donde se realiza y el resultado esperado.', 'DocLead'))
rows = [[P('Caso de uso', 'CellHeader'), P('Pantalla', 'CellHeader'), P('Cómo se resuelve', 'CellHeader')]]
use_cases = [
    ('Crear producto', '/productos/nuevo', 'Se capturan datos, clasificación, categorías, géneros e imágenes. Después se agregan keys desde Inventario para habilitar la venta.'),
    ('Editar producto', '/productos/:id/editar', 'Permite cambiar datos e imágenes; al guardar, el catálogo del storefront muestra los cambios.'),
    ('Activar o desactivar', '/productos', 'La acción cambia la visibilidad del producto en el portal del cliente sin borrarlo.'),
    ('Ajustar inventario', '/inventario', 'Agrega keys nuevas o retira unidades disponibles, registra el motivo y conserva el historial.'),
    ('Consultar órdenes', '/ordenes y /ordenes/:id', 'Filtra por estado, periodo y correo. El detalle muestra cliente, juegos, cantidades e importe.'),
    ('Cambiar el estado de la orden', 'Solo consulta el estado', 'No se permite cambiarlo manualmente. Las compras digitales quedan pendientes, completadas o canceladas según el pago; no hay envío físico.'),
    ('Ver el tablero de resumen', '/', 'Muestra órdenes y ventas del periodo, productos bajo el umbral y juegos más vendidos.'),
    ('Gestionar categorías', '/categorias', 'Permite crear, renombrar y eliminar categorías; el panel confirma antes de borrar.'),
    ('Organizar por género', '/generos y producto', 'Permite mantener géneros y asignarlos a los juegos para apoyar la clasificación del catálogo.'),
]
for case, screen, outcome in use_cases:
    rows.append([P(case, 'CellBold'), P(screen, 'Cell'), P(outcome, 'Cell')])
table = Table(rows, colWidths=[150, 160, 428], repeatRows=1, hAlign='LEFT')
table.setStyle(TableStyle([
    ('BACKGROUND', (0, 0), (-1, 0), INK), ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
    ('BACKGROUND', (0, 6), (-1, 6), AMBER),
    ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, PALE]),
    ('GRID', (0, 0), (-1, -1), .45, LINE), ('VALIGN', (0, 0), (-1, -1), 'TOP'),
    ('LEFTPADDING', (0, 0), (-1, -1), 8), ('RIGHTPADDING', (0, 0), (-1, -1), 8),
    ('TOPPADDING', (0, 0), (-1, -1), 7), ('BOTTOMPADDING', (0, 0), (-1, -1), 7),
]))
story.append(table)
story.append(Spacer(1, 4 * mm))
story.append(P('Al retirar stock, el sistema conserva el motivo del ajuste. La pantalla no manipula keys ya vendidas ni cambia órdenes aprobadas.', 'CellSmall'))

# Page three: role matrix and operating rules.
story.append(PageBreak())
story.append(P('Roles y acceso', 'DocTitle'))
story.append(P('El menú ayuda a orientarse; la API es quien valida el token y el rol en cada operación protegida.', 'DocLead'))
role_rows = [[P('Rol', 'CellHeader'), P('Qué ve', 'CellHeader'), P('Qué puede hacer', 'CellHeader')],
    [P('Visitante', 'CellBold'), P('La pantalla de acceso del panel.', 'Cell'), P('Iniciar sesión. No consulta datos administrativos.', 'Cell')],
    [P('CLIENTE', 'CellBold'), P('No entra al panel. El acceso termina en el inicio de sesión con un mensaje de permisos.', 'Cell'), P('Usa la aplicación pública para ver el catálogo, comprar y consultar sus propias órdenes. No administra el negocio.', 'Cell')],
    [P('ADMINISTRADOR', 'CellBold'), P('Resumen, productos, taxonomías, inventario y órdenes.', 'Cell'), P('Administra el catálogo e inventario, consulta órdenes y revisa las métricas de operación.', 'Cell')],
]
role_table = Table(role_rows, colWidths=[120, 260, 358], repeatRows=1)
role_table.setStyle(TableStyle([
    ('BACKGROUND', (0, 0), (-1, 0), INK), ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
    ('BACKGROUND', (0, 3), (-1, 3), GREEN), ('ROWBACKGROUNDS', (0, 1), (-1, 2), [colors.white, PALE]),
    ('GRID', (0, 0), (-1, -1), .5, LINE), ('VALIGN', (0, 0), (-1, -1), 'TOP'),
    ('LEFTPADDING', (0, 0), (-1, -1), 9), ('RIGHTPADDING', (0, 0), (-1, -1), 9),
    ('TOPPADDING', (0, 0), (-1, -1), 10), ('BOTTOMPADDING', (0, 0), (-1, -1), 10),
]))
story.append(role_table)
story.append(Spacer(1, 8 * mm))
story.append(P('Decisiones sobre la tienda digital', 'Section'))
notes = [
    '<b>Keys y stock:</b> cada unidad es una key digital. El inventario muestra el conteo de keys disponibles; los ajustes positivos requieren una key por unidad.',
    '<b>Órdenes:</b> el servicio establece el estado al procesar el pago. La aplicación no agrega paquetería, guías ni cambios manuales de envío.',
    '<b>Seguridad:</b> el cliente no puede operar rutas administrativas aunque conozca su dirección. La API responde sin permiso para un rol incorrecto.',
    '<b>Confirmaciones:</b> el panel pide confirmación antes de eliminar una categoría o un género, y antes de registrar un movimiento de inventario.',
]
note_rows = [[P(f'- {note}', 'Callout')] for note in notes]
note_table = Table(note_rows, colWidths=[738])
note_table.setStyle(TableStyle([
    ('BACKGROUND', (0, 0), (-1, -1), PALE), ('BOX', (0, 0), (-1, -1), .6, LINE), ('INNERGRID', (0, 0), (-1, -1), .4, LINE),
    ('LEFTPADDING', (0, 0), (-1, -1), 11), ('RIGHTPADDING', (0, 0), (-1, -1), 11),
    ('TOPPADDING', (0, 0), (-1, -1), 8), ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
]))
story.append(note_table)

OUTPUT.parent.mkdir(parents=True, exist_ok=True)
doc.build(story, onFirstPage=draw_footer, onLaterPages=draw_footer)
print(OUTPUT)
