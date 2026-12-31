"""논문 그림 3의 선 좌표를 읽어 시력 표를 만든다.
  python analysis/extract.py 논문.pdf > analysis/acuity.json
논문: https://www.aist.go.jp/pdf/aist_e/synthesiology_e/vol6_no1/vol06_01_p38_p49.pdf  (pypdfium2 필요)
"""
import ctypes, json, math, sys
import pypdfium2 as pdfium, pypdfium2.raw as c

def paths(page):
    for o in page.get_objects(filter=[c.FPDF_PAGEOBJ_PATH], max_depth=5):
        m, out = o.get_matrix(), []
        for i in range(c.FPDFPath_CountSegments(o)):
            x, y = ctypes.c_float(), ctypes.c_float()
            c.FPDFPathSegment_GetPoint(c.FPDFPath_GetPathSegment(o, i), x, y)
            out.append(m.on_point(x.value, y.value))
        yield out

P = list(paths(pdfium.PdfDocument(sys.argv[1])[3]))
# 세로축: 시력 0.1은 158.27, 1.0은 235.2 (긴 눈금). 작은 눈금 0.2~0.9로 맞는지 본다
V = lambda y: 0.1 * 10 ** ((y - 158.27) / (235.2 - 158.27))
for want, y in ((.2, 182.17), (.3, 195.45), (.5, 212.58), (2, 258.17)):
    assert abs(V(y) / want - 1) < .03, (want, V(y))
A = [q for q in P if len(q) == 5 and abs(q[0][0] - 155.86) < .1 and abs(q[4][0] - 248.06) < .1]
B = [q for q in P if len(q) == 9 and abs(q[0][0] - 311.75) < .1]
assert len(A) == len(B) == 7
A.sort(key=lambda q: q[1][1] + q[4][1]); 
# 0.5m와 5m에서의 차례로 나이를 가린다: 70, 60, 50, 40, 30, 10, 20대 (그림의 기호로 확인)
near = {k: [round(V(y), 3) for _, y in q] for k, q in zip(('70', '60', '50', '40', '30', '10', '20'), A)}
# 밝기: 나이마다 100 cd/m2일 때와의 비를 구해 기하평균
rel = [[V(y) / V(q[7][1]) for _, y in q] for q in B]
light = [round(math.exp(sum(math.log(r[i]) for r in rel) / 7), 3) for i in range(9)]
json.dump({'distance_m': [.3, .5, 1, 2, 5], 'acuity': near, 'luminance': [.05, .1, .3, 1, 3, 10, 30, 100, 1000], 'relative': light}, sys.stdout, indent=1)
