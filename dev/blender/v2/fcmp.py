# the field's front map against the scans' mean: the model, the difference, and one number (rms over cells the scans cover)
import numpy as np, json, sys
J = json.load(open(sys.argv[1])); M = np.array(J['M'], float); S = np.load('out/scanmean.npy'); mean, sd = S
rows = [63, 51, 39, 27, 15, 9, 3, 0, -3, -9, -15, -21, -27]; cols = list(range(-55, 56, 5))
D = M - mean; ok = ~np.isnan(D)
def show(t, A):
    print(t); [print('%+4d ' % d + ''.join('%5.0f' % v if not np.isnan(v) else '    .' for v in A[i])) for i, d in enumerate(rows)]
if len(sys.argv) > 2: show('model', M)
show('model - scans', D)
c = np.abs(np.array(cols)) <= 30; print('rms all %.1f   rms |x|<=30 %.1f   mean all %+.1f' % (np.sqrt(np.nanmean(D**2)), np.sqrt(np.nanmean(D[:, c]**2)), np.nanmean(D)))
