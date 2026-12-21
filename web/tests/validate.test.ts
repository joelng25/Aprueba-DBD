import { describe, test, expect } from 'bun:test';
import { validateQuestionsImport } from '../src/types/validate-import';
const valid = () => ({topics:[{id:'t',title:'Topic',section:'Section',sortOrder:1}],questions:[{id:'q',number:1,topicId:'t',text:'Question',options:[{letter:'A',text:'Yes'},{letter:'B',text:'No'}],correctLetter:'A',explicacion:null}]});
describe('question validation', () => {
 test('valid question',()=>expect(validateQuestionsImport(valid())).toBe(true));
 test('duplicate topics',()=>{const d=valid(); d.topics.push(d.topics[0]);expect(()=>validateQuestionsImport(d)).toThrow('duplicate topic');});
 test('duplicate questions',()=>{const d=valid(); d.questions.push(d.questions[0]);expect(()=>validateQuestionsImport(d)).toThrow('duplicate question');});
 test('duplicate numbers',()=>{const d=valid(); d.questions.push({...d.questions[0],id:'q2'});expect(()=>validateQuestionsImport(d)).toThrow('duplicate question numbers');});
 test('missing topic',()=>{const d=valid(); d.questions[0].topicId='absent';expect(()=>validateQuestionsImport(d)).toThrow('must exist');});
 test('absent answer',()=>{const d=valid(); d.questions[0].correctLetter='C';expect(()=>validateQuestionsImport(d)).toThrow('correct answer');});
 test('duplicate options',()=>{const d=valid();d.questions[0].options.push(d.questions[0].options[0]);expect(()=>validateQuestionsImport(d)).toThrow('duplicate option');});
});

describe('malformed input is rejected before import', () => {
  test.each([null, [], {}, {topics: null, questions: []}, {topics: [], questions: []}].map(value => [value]))('invalid root %p', value => {
    expect(() => validateQuestionsImport(value)).toThrow();
  });
  test.each(['id', 'title', 'section'])('blank topic %s', key => {
    const data = valid();
    Object.assign(data.topics[0], {[key]: '   '});
    expect(() => validateQuestionsImport(data)).toThrow('non-empty');
  });
  test.each([-1, 0.5, NaN, Infinity])('invalid sortOrder %p', sortOrder => {
    const data = valid(); data.topics[0].sortOrder = sortOrder;
    expect(() => validateQuestionsImport(data)).toThrow('sortOrder');
  });
  test('duplicate sortOrder', () => {
    const data = valid(); data.topics.push({...data.topics[0], id: 't2'});
    expect(() => validateQuestionsImport(data)).toThrow('sortOrder');
  });
  test.each([0, -1, 1.5, NaN, Infinity])('invalid question number %p', number => {
    const data = valid(); data.questions[0].number = number;
    expect(() => validateQuestionsImport(data)).toThrow('positive integer');
  });
  test.each(['id', 'topicId', 'text'])('blank question %s', key => {
    const data = valid(); Object.assign(data.questions[0], {[key]: ' '});
    expect(() => validateQuestionsImport(data)).toThrow('non-empty');
  });
  test('only one choice', () => {
    const data = valid(); data.questions[0].options.pop();
    expect(() => validateQuestionsImport(data)).toThrow('2-7');
  });
  test('duplicate option content', () => {
    const data = valid(); data.questions[0].options[1].text = 'Yes';
    expect(() => validateQuestionsImport(data)).toThrow('option text');
  });
  test.each([null, ''])('invalid option %p', option => {
    const data = valid(); Object.assign(data.questions[0].options, {0: option});
    expect(() => validateQuestionsImport(data)).toThrow();
  });
  test('blank option text', () => {
    const data = valid(); data.questions[0].options[0].text = ' ';
    expect(() => validateQuestionsImport(data)).toThrow('non-empty');
  });
  test('invalid option letter', () => {
    const data = valid(); data.questions[0].options[0].letter = 'H';
    expect(() => validateQuestionsImport(data)).toThrow('A-G');
  });
  test('null topic and null question have useful errors', () => {
    const data = valid(); Object.assign(data.topics, {0: null});
    expect(() => validateQuestionsImport(data)).toThrow('topics[0] must be object');
    const other = valid(); Object.assign(other.questions, {0: null});
    expect(() => validateQuestionsImport(other)).toThrow('questions[0] must be object');
  });
});
