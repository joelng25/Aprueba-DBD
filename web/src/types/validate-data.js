const OPTION_LETTERS = new Set(["A", "B", "C", "D", "E", "F", "G"]);

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function record(value, name) {
  assert(value !== null && typeof value === "object" && !Array.isArray(value), `${name} must be object`);
}

function text(value, name) {
  assert(typeof value === "string" && value.trim().length > 0, `${name} must be non-empty text`);
}

function unique(values, name) {
  assert(new Set(values).size === values.length, `duplicate ${name}`);
}

/** Validate structure, references and answer identity before modifying the database. */
export function assertQuestionsData(data) {
  record(data, "data");
  assert(Array.isArray(data.topics) && data.topics.length > 0, "topics must be non-empty array");
  assert(Array.isArray(data.questions) && data.questions.length > 0, "questions must be non-empty array");

  data.topics.forEach((topic, i) => {
    const name = `topics[${i}]`;
    record(topic, name);
    for (const key of ["id", "title", "section"]) text(topic[key], `${name}.${key}`);
    assert(Number.isSafeInteger(topic.sortOrder) && topic.sortOrder >= 0, `${name}.sortOrder must be a non-negative integer`);
  });
  unique(data.topics.map(t => t.id), "topic IDs");
  unique(data.topics.map(t => t.sortOrder), "topic sortOrder");
  const topicIds = new Set(data.topics.map(t => t.id));

  data.questions.forEach((question, i) => {
    const name = `questions[${i}]`;
    record(question, name);
    for (const key of ["id", "topicId", "text"]) text(question[key], `${name}.${key}`);
    assert(Number.isSafeInteger(question.number) && question.number > 0, `${name}.number must be a positive integer`);
    assert(topicIds.has(question.topicId), `${name}.topicId must exist in topics`);
    assert(Array.isArray(question.options) && question.options.length >= 2 && question.options.length <= 7, `${name}.options must contain 2-7 choices`);
    question.options.forEach((option, j) => {
      record(option, `${name}.options[${j}]`);
      assert(OPTION_LETTERS.has(option.letter), `${name}.options[${j}].letter must be A-G`);
      text(option.text, `${name}.options[${j}].text`);
    });
    unique(question.options.map(o => o.letter), `${name} duplicate option letters`);
    unique(question.options.map(o => o.text.trim()), `${name} option text`);
    assert(OPTION_LETTERS.has(question.correctLetter), `${name}.correctLetter must be A-G`);
    assert(question.options.filter(o => o.letter === question.correctLetter).length === 1, `${name}: exactly one correct answer must exist among options`);
    assert(question.explicacion === null || typeof question.explicacion === "string", `${name}.explicacion must be null or string`);
  });
  unique(data.questions.map(q => q.id), "question IDs");
  unique(data.questions.map(q => q.number), "question numbers");
}
