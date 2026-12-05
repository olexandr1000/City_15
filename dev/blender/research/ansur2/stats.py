# ANSUR II (US Army anthropometric survey, 2012, public release; 1,986 women): means, spread and the change per unit of BMI for the
# measures the lower-body model uses. usage: python3 stats.py [measure ...]
import csv, sys, os, numpy as np
f = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ANSUR_II_FEMALE_Public.csv')
r = csv.reader(open(f, encoding='latin-1')); h = next(r); rows = list(r)
col = lambda n: np.array([float(x[h.index(n)]) for x in rows])
st = col('stature'); wt = col('weightkg')/10; bmi = wt/(st/1000)**2
print('women %d  stature %.0f +- %.0f mm  BMI %.1f +- %.1f' % (len(rows), st.mean(), st.std(), bmi.mean(), bmi.std()))
ms = sys.argv[1:] or ['hipbreadth', 'buttockdepth', 'buttockcircumference', 'thighcircumference', 'lowerthighcircumference', 'crotchheight', 'trochanterionheight', 'thighclearance', 'waistcircumference']
for m in ms:
    v = col(m); b, a = np.polyfit(bmi, v, 1)
    print('%-24s mean %6.0f sd %4.0f  10/50/90%% %s  per BMI unit %+5.1f (r %.2f)  at BMI 21/25/30: %.0f / %.0f / %.0f' % (m, v.mean(), v.std(), np.round(np.percentile(v, [10, 50, 90])).astype(int), b, np.corrcoef(bmi, v)[0, 1], a + 21*b, a + 25*b, a + 30*b))
