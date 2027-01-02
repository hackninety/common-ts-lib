// @vitest-environment jsdom
import {act} from 'react';
import {createRoot} from 'react-dom/client';
import {afterEach, describe, expect, it, vi} from 'vitest';
import {MingliCaseLibrary, type CaseReference} from '../src/index.js';
import type {CaseStudy, CorpusApi} from '../src/corpus-types.js';

(globalThis as {IS_REACT_ACT_ENVIRONMENT?:boolean}).IS_REACT_ACT_ENVIRONMENT = true;
const nodes: (()=>void)[] = [];
afterEach(async()=>{for(const dispose of nodes.splice(0)) await act(dispose);});
describe('explicit reference answer boundary',()=>{
  it('keeps the selected case separate from filters and restores its page and focus',async()=>{
    const study:CaseStudy = {meta:{id:'s/c/p',sourceId:'s',collectionId:'c',title:'测试命例',year:null,gender:'unknown',method:'unknown',methodRaw:null,topics:[],questionCount:0,answerSource:'unspecified',timePrecision:'unverified-clock',timezoneKnown:false,hasReferenceCharts:false}, profile:{gender:'unknown',birth:{year:1900,month:1,day:1,hour:12,minute:0,place:null,timeRaw:null,raw:'原始12:00',timePrecision:'unverified-clock',timezone:null,utcOffset:null,dst:null,birthNotes:['钟点未核实；原件缺少精确依据。']}},context:[],questions:[],provenance:{sourceUrl:'https://example.org/source',revision:'fixed-revision',rawPath:'case.json',questionSources:[]}};
    const answers = {caseId:study.meta.id,answerSource:'unspecified',answers:[],knownEvents:{事业:['SECRET-EVENT']},notes:['SECRET-NOTE']};
    const loadAnswers=vi.fn(async()=>answers);
    const build=vi.fn((_study:CaseStudy, options?:{mode?:'practice'|'reference';answers?:unknown})=>JSON.stringify(options));
    const api:CorpusApi={getSources:()=>[],getCollections:()=>[],getMethods:()=>[],getTopics:()=>[],getStats:()=>({cases:41,questions:0}),
      getCaseIndex:(filter)=>Array.from({length:41},(_,i)=>({...study.meta,id:String(i),title:'案例'+i})).filter(x=>!filter?.query || x.title===filter.query),
      loadCase:async id=>({...study,meta:{...study.meta,id,title:'案例'+id}}),loadCaseAnswers:loadAnswers,loadReferenceCharts:async()=>undefined,buildCasePrompt:build};
    const reference=vi.fn<(value:CaseReference|null)=>void>();
    const container=document.createElement('div');document.body.appendChild(container);const root=createRoot(container);nodes.push(()=>{root.unmount();container.remove();});
    await act(async()=>{root.render(<MingliCaseLibrary loadLibrary={async()=>api} onReferenceChange={reference}/>);});
    const button=(text:string)=>{const found=Array.from(container.querySelectorAll('button')).find(item=>item.textContent?.startsWith(text));if(!found)throw Error('Missing button '+text);return found;};
    const click=async (text:string)=>act(async()=>button(text).click());
    const filter=async (value:string)=>act(async()=>{
      const input=container.querySelector('input')!;
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value')!.set!.call(input,value);
      input.dispatchEvent(new Event('input',{bubbles:true}));
    });
    expect(container.querySelectorAll('.ml-case')).toHaveLength(20);
    await click('下一页');
    const list = container.querySelector<HTMLElement>('.ml-list')!;
    list.scrollTop = 112;
    await click('案例25');
    expect(list.scrollTop).toBe(112);
    await click('用于 AI 参考（不含答案）');
    const ref=reference.mock.lastCall?.[0];
    expect(ref?.caseId).toBe('25');
    await filter('案例3');
    expect(container.querySelectorAll('.ml-case')).toHaveLength(1);
    expect(container.textContent).toContain('当前题目在筛选外');
    await filter('不存在');
    expect(container.querySelectorAll('.ml-case')).toHaveLength(0);
    expect(reference.mock.lastCall?.[0]).toBe(ref);
    await click('显示这一题');
    expect(document.activeElement).toBe(button('案例25'));
    expect(loadAnswers).not.toHaveBeenCalled();
    await filter('案例3');await click('取消参考');
    expect(reference.mock.lastCall?.[0]).toBeNull();
    expect(container.querySelector('h3')?.textContent).toBe('案例25');
  });
  it('never fetches hidden answers for a reference, requires reveal and opt-in, and revokes included answers on hide',async()=>{
    const study:CaseStudy = {meta:{id:'s/c/p',sourceId:'s',collectionId:'c',title:'测试命例',year:null,gender:'unknown',method:'unknown',methodRaw:null,topics:[],questionCount:0,answerSource:'unspecified',timePrecision:'unverified-clock',timezoneKnown:false,hasReferenceCharts:false}, profile:{gender:'unknown',birth:{year:1900,month:1,day:1,hour:12,minute:0,place:null,timeRaw:null,raw:'原始12:00',timePrecision:'unverified-clock',timezone:null,utcOffset:null,dst:null,birthNotes:['钟点未核实；原件缺少精确依据。']}},context:[],questions:[],provenance:{sourceUrl:'https://example.org/source',revision:'fixed-revision',rawPath:'case.json',questionSources:[]}};
    const answers = {caseId:study.meta.id,answerSource:'unspecified',answers:[],knownEvents:{事业:['SECRET-EVENT']},notes:['SECRET-NOTE']};
    const loadAnswers=vi.fn(async()=>answers);
    const build=vi.fn((_study:CaseStudy, options?:{mode?:'practice'|'reference';answers?:unknown})=>JSON.stringify(options));
    const api:CorpusApi={getSources:()=>[],getCollections:()=>[],getMethods:()=>[],getTopics:()=>[],getStats:()=>({cases:1,questions:0}),getCaseIndex:()=>[study.meta],loadCase:async()=>study,loadCaseAnswers:loadAnswers,loadReferenceCharts:async()=>undefined,buildCasePrompt:build};
    const reference=vi.fn<(value:CaseReference|null)=>void>();
    const container=document.createElement('div');document.body.appendChild(container);const root=createRoot(container);nodes.push(()=>{root.unmount();container.remove();});
    await act(async()=>{root.render(<MingliCaseLibrary loadLibrary={async()=>api} onReferenceChange={reference}/>);});
    const button=(text:string)=>{const found=Array.from(container.querySelectorAll('button')).find(item=>item.textContent?.startsWith(text));if(!found)throw Error('Missing button '+text);return found;};
    await act(async()=>{button('测试命例').click();});
    expect(container.textContent).toContain('12:00（未核实）');expect(container.textContent).toContain('钟点未核实；原件缺少精确依据。');
    expect(button('用于 AI 参考（含已揭晓答案）').disabled).toBe(true);
    await act(async()=>{button('用于 AI 参考（不含答案）').click();});
    expect(loadAnswers).not.toHaveBeenCalled();
    expect(build).toHaveBeenLastCalledWith(study,{mode:'reference'});
    expect(reference.mock.lastCall?.[0]).toMatchObject({includesAnswers:false,sourceRevision:'fixed-revision'});
    await act(async()=>{button('揭晓答案').click();});expect(loadAnswers).toHaveBeenCalledTimes(1);
    await act(async()=>{button('用于 AI 参考（不含答案）').click();});
    expect(build).toHaveBeenLastCalledWith(study,{mode:'reference'});
    await act(async()=>{button('用于 AI 参考（含已揭晓答案）').click();});
    expect(reference.mock.lastCall?.[0]).toMatchObject({includesAnswers:true});
    expect(reference.mock.lastCall?.[0]?.text).toContain('SECRET-EVENT');
    const clipboard={writeText:vi.fn(async()=>{})};Object.defineProperty(navigator,'clipboard',{value:clipboard,configurable:true});
    await act(async()=>{button('复制练习提示词').click();});expect(build).toHaveBeenLastCalledWith(study,{mode:'practice'});expect(clipboard.writeText).toHaveBeenCalledWith('{"mode":"practice"}');
    await act(async()=>{button('隐藏答案').click();});expect(reference.mock.lastCall).toEqual([null]);expect(button('用于 AI 参考（含已揭晓答案）').disabled).toBe(true);
    await act(async()=>{button('用于 AI 参考（不含答案）').click();});expect(loadAnswers).toHaveBeenCalledTimes(1);expect(reference.mock.lastCall?.[0]?.text).not.toContain('SECRET');
  });
});
