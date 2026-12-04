#!/bin/bash
# The regression suite (headless Chromium through Playwright; `npm i playwright` if it is not installed).
#   bash dev/run_tests.sh            the core suite (about 20-30 min): age gates, every system, the reproductive views, renderer
#   bash dev/run_tests.sh ej         the ejaculation and memory tests only (about 5 min)
#   bash dev/run_tests.sh all        both
# The log goes to dev/out/tests.log. What passing looks like is in dev/README.md.
cd "$(dirname "$0")/.." || exit 1
mkdir -p dev/out; LOG=dev/out/tests.log; : > $LOG
CORE="d_minor g_back_minor x_minor mx_minor rexam_minor quirks nofield groom life life_places life_home life_bb life_inv life_gen life_px life_ms life_ms2 life_ms3 ms_minor ms_places ms_ways ms_ui ms_sound ms_px ms_look ms_layout rexam_test castr2 conv_test anat_test pose_test skin_test health_ui live_test hf_test sandbox_test child_test trauma_test aug_test res_ui man_chk sel_test rec_all custody_test sti_ui sxsim_test b_nan vv_state h_nan"
EJ="e_rob e_after4 e_mem e_trail e_multi"
case "$1" in ej) SET="$EJ";; all) SET="$CORE $EJ";; *) SET="$CORE";; esac
bash dev/check.sh | tee -a $LOG
for t in $SET; do echo "== $t" | tee -a $LOG; timeout 400 node dev/tests/$t.js $( [ $t = e_multi ] && echo 4 ) 2>&1 | tail -3 | cut -c1-240 | tee -a $LOG; done
if [ "$1" != ej ]; then
  echo "== m_tab" | tee -a $LOG; timeout 300 node dev/tests/m_tab.js 1500 2>&1 | tail -2 | cut -c1-240 | tee -a $LOG
  echo "== v2_shot" | tee -a $LOG; timeout 300 node dev/tests/v2_shot.js 390 2>&1 | tail -2 | cut -c1-240 | tee -a $LOG
  echo "== m_sw" | tee -a $LOG; timeout 300 node dev/tests/m_sw.js 2>&1 | tail -2 | cut -c1-240 | tee -a $LOG
fi
echo "ALLDONE" | tee -a $LOG
echo "summary: $(grep -c 'errors \[\]' $LOG) lines 'errors []', $(grep -c 'errors \[\"' $LOG) with errors, $(grep -c 'bad \[\[' $LOG) 'bad [[', $(grep -ci 'crash\|timeout\|Error:' $LOG) crash/timeout/Error lines"
