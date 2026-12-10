import fs from 'node:fs';
import path from 'node:path';

const contentPath = path.resolve(process.cwd(), 'content/siteContent.json');
const raw = fs.readFileSync(contentPath, 'utf8');
const data = JSON.parse(raw);

function assert(condition, message) {
  if (!condition) {
    throw new Error(`Invalid siteContent.json: ${message}`);
  }
}

function assertNonEmptyString(value, fieldPath) {
  assert(typeof value === 'string' && value.trim().length > 0, `${fieldPath} must be a non-empty string`);
}

function assertNonEmptyArray(value, fieldPath) {
  assert(Array.isArray(value) && value.length > 0, `${fieldPath} must be a non-empty array`);
}

assertNonEmptyString(data.company?.name, 'company.name');
assertNonEmptyString(data.company?.legalName, 'company.legalName');
assertNonEmptyString(data.company?.email, 'company.email');
assertNonEmptyString(data.company?.website, 'company.website');
assertNonEmptyArray(data.company?.location, 'company.location');

assertNonEmptyString(data.seo?.title, 'seo.title');
assertNonEmptyString(data.seo?.description, 'seo.description');
assertNonEmptyArray(data.seo?.keywords, 'seo.keywords');

assertNonEmptyString(data.hero?.eyebrow, 'hero.eyebrow');
assertNonEmptyString(data.hero?.headingBefore, 'hero.headingBefore');
assertNonEmptyString(data.hero?.headingHighlight, 'hero.headingHighlight');
assertNonEmptyString(data.hero?.headingAfter, 'hero.headingAfter');
assertNonEmptyString(data.hero?.summary, 'hero.summary');
assertNonEmptyArray(data.hero?.stats, 'hero.stats');

assertNonEmptyArray(data.ecosystem, 'ecosystem');
assertNonEmptyArray(data.capabilities, 'capabilities');
data.capabilities.forEach((item, idx) => {
  assertNonEmptyString(item.title, `capabilities[${idx}].title`);
  assertNonEmptyString(item.description, `capabilities[${idx}].description`);
  assert(Array.isArray(item.tags), `capabilities[${idx}].tags must be an array`);
});

assertNonEmptyArray(data.process, 'process');
data.process.forEach((step, idx) => {
  assertNonEmptyString(step.title, `process[${idx}].title`);
  assertNonEmptyString(step.description, `process[${idx}].description`);
});

assertNonEmptyArray(data.approach, 'approach');
assertNonEmptyArray(data.capabilityMatrix, 'capabilityMatrix');
assertNonEmptyArray(data.engagementModels, 'engagementModels');

assertNonEmptyArray(data.team, 'team');
data.team.forEach((member, idx) => {
  assertNonEmptyString(member.name, `team[${idx}].name`);
  assertNonEmptyString(member.role, `team[${idx}].role`);
  assertNonEmptyString(member.bio, `team[${idx}].bio`);
});

assertNonEmptyString(data.careersIntro?.talentEmail, 'careersIntro.talentEmail');
assertNonEmptyString(data.careersIntro?.applyNote, 'careersIntro.applyNote');
assert(Array.isArray(data.careers), 'careers must be an array');
data.careers.forEach((role, idx) => {
  assertNonEmptyString(role.id, `careers[${idx}].id`);
  assertNonEmptyString(role.title, `careers[${idx}].title`);
  assertNonEmptyString(role.department, `careers[${idx}].department`);
  assertNonEmptyString(role.summary, `careers[${idx}].summary`);
});

assert(Array.isArray(data.blog), 'blog must be an array');
data.blog.forEach((post, idx) => {
  assertNonEmptyString(post.slug, `blog[${idx}].slug`);
  assertNonEmptyString(post.title, `blog[${idx}].title`);
  assertNonEmptyString(post.category, `blog[${idx}].category`);
  assertNonEmptyString(post.date, `blog[${idx}].date`);
  assertNonEmptyArray(post.content, `blog[${idx}].content`);
});

assertNonEmptyString(data.contact?.title, 'contact.title');
assertNonEmptyString(data.contact?.successMessage, 'contact.successMessage');

console.log('content/siteContent.json validated successfully.');
