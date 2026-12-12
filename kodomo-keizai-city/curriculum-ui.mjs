import {learningRoute,learningStatus,recommendStep} from './curriculum.mjs';
import {visualCard} from './visual-choice.mjs';
export function curriculumView(state){
 const route=learningRoute(state.grade),rec=recommendStep(state,route.steps),count=route.steps.filter(s=>learningStatus(state,s).done).length;
 return `<section class="panel section learning-path" id="recommendation" tabindex="-1" aria-labelledby="path-heading"><div class="section-head"><h2 id="path-heading">${route.title}</h2><span class="path-count">${count} / ${route.steps.length} 体験済み</span></div><div class="visual-choice-grid">${route.steps.map(s=>{const st=learningStatus(state,s);return visualCard({action:st.draft?s.resume:s.start,id:s.id,title:s.title,art:s.art,tag:'STEP '+s.step,recommended:s.step===rec.step,done:st.done,draft:st.draft,cta:st.draft?'つづきから':st.done?'もう一度':'はじめる'});}).join('')}</div><details class="visual-help"><summary>おすすめについて</summary><p>${route.basis}。アプリ独自の目安です。学校の単元順や学力を判定しません。記録は各エリア直近30件から確認しています。</p></details><div class="actions"><button class="secondary" data-action="town-jump">街からえらぶ</button><button class="secondary" data-action="grade-jump">学年を変える</button></div></section>`;
}
