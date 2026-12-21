import { describe, test, expect } from 'bun:test';
import { splitExplanation } from '../src/components/explanation-sections';
import { parseSelectedTopics } from '../src/screens/test-selection';

describe('explanation headings', () => {
  test('plain explanations stay intact', () => {
    expect(splitExplanation('Una explicació.')).toEqual({summary:'Una explicació.',detail:null,analysis:null});
  });
  test('current dataset headings are separated without duplicate content', () => {
    expect(splitExplanation('**Resum ràpid:** Breu.\n\n**Explicació detallada:** Detall.\n\n**Anàlisi de les opcions:** Alternatives.')).toEqual({summary:'**Resum ràpid:** Breu.',detail:'Detall.',analysis:'Alternatives.'});
  });
  test('legacy headings and detail at the start', () => {
    expect(splitExplanation("**Explicació Detallada:** Detall. **Anàlisi d'opcions falses:** Alternatives.")).toEqual({summary:'',detail:'Detall.',analysis:'Alternatives.'});
  });
  test('analysis without detail is not repeated in the summary', () => {
    expect(splitExplanation("Breu. **Anàlisi d'opcions falses:** Alternatives.")).toEqual({summary:'Breu.',detail:null,analysis:'Alternatives.'});
  });
});

describe('stored test selections', () => {
  test.each([null, '', 'oops', 'null', '{}', '4', '"topic"'])('invalid stored value %p', raw => {
    expect(parseSelectedTopics(raw)).toEqual([]);
  });
  test('keeps only unique non-empty string IDs', () => {
    expect(parseSelectedTopics('["0.1",null,3,"",{},"0.1","5.4"]')).toEqual(['0.1','5.4']);
  });
});
