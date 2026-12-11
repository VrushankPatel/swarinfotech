import fs from 'node:fs';
import path from 'node:path';

const contentPath = path.resolve(process.cwd(), 'content/siteContent.json');
const raw = fs.readFileSync(contentPath, 'utf8');
const data = JSON.parse(raw);

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const URL_RE = /^https?:\/\/[^\s/$.?#].[^\s]*$/i;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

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

function assertEmail(value, fieldPath) {
  assertNonEmptyString(value, fieldPath);
  assert(EMAIL_RE.test(value.trim()), `${fieldPath} ("${value}") must be a valid email address`);
}

function assertUrl(value, fieldPath) {
  assertNonEmptyString(value, fieldPath);
  assert(URL_RE.test(value.trim()), `${fieldPath} ("${value}") must be a valid http(s) URL`);
}

function assertIsoDate(value, fieldPath) {
  assertNonEmptyString(value, fieldPath);
  assert(DATE_RE.test(value.trim()), `${fieldPath} ("${value}") must use YYYY-MM-DD format`);
}

assertNonEmptyString(data.company?.name, 'company.name');
assertNonEmptyString(data.company?.legalName, 'company.legalName');
assertEmail(data.company?.email, 'company.email');
assertUrl(data.company?.website, 'company.website');
if (data.company?.linkedinUrl) {
  assertUrl(data.company.linkedinUrl, 'company.linkedinUrl');
}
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
data.capabilityMatrix.forEach((row, idx) => {
  assertNonEmptyString(row.area, `capabilityMatrix[${idx}].area`);
  assertNonEmptyString(row.scope, `capabilityMatrix[${idx}].scope`);
});
assertNonEmptyArray(data.engagementModels, 'engagementModels');

assert(Array.isArray(data.faqs), 'faqs must be an array');
data.faqs.forEach((faq, idx) => {
  assertNonEmptyString(faq.question, `faqs[${idx}].question`);
  assertNonEmptyString(faq.answer, `faqs[${idx}].answer`);
});

assertNonEmptyArray(data.team, 'team');
data.team.forEach((member, idx) => {
  assertNonEmptyString(member.name, `team[${idx}].name`);
  assertNonEmptyString(member.role, `team[${idx}].role`);
  assertNonEmptyString(member.bio, `team[${idx}].bio`);
  if (member.linkedin) {
    assertUrl(member.linkedin, `team[${idx}].linkedin`);
  }
});

assertEmail(data.careersIntro?.talentEmail, 'careersIntro.talentEmail');
assertNonEmptyString(data.careersIntro?.applyNote, 'careersIntro.applyNote');
assert(Array.isArray(data.careers), 'careers must be an array');
const careerIds = new Set();
data.careers.forEach((role, idx) => {
  assertNonEmptyString(role.id, `careers[${idx}].id`);
  assert(!careerIds.has(role.id), `Duplicate career id: "${role.id}"`);
  careerIds.add(role.id);
  if (role.status !== undefined) {
    assert(
      role.status === 'open' || role.status === 'closed',
      `careers[${idx}].status must be "open" or "closed"`,
    );
  }
  assertNonEmptyString(role.title, `careers[${idx}].title`);
  assertNonEmptyString(role.department, `careers[${idx}].department`);
  assertNonEmptyString(role.summary, `careers[${idx}].summary`);
});

assert(Array.isArray(data.blog), 'blog must be an array');
const blogSlugs = new Set();
data.blog.forEach((post, idx) => {
  assertNonEmptyString(post.slug, `blog[${idx}].slug`);
  assert(!blogSlugs.has(post.slug), `Duplicate blog slug: "${post.slug}"`);
  blogSlugs.add(post.slug);
  if (post.status !== undefined) {
    assert(
      post.status === 'published' || post.status === 'draft',
      `blog[${idx}].status must be "published" or "draft"`,
    );
  }
  assertNonEmptyString(post.title, `blog[${idx}].title`);
  assertNonEmptyString(post.category, `blog[${idx}].category`);
  assertIsoDate(post.date, `blog[${idx}].date`);
  if (post.updatedAt) {
    assertIsoDate(post.updatedAt, `blog[${idx}].updatedAt`);
  }
  assertNonEmptyArray(post.content, `blog[${idx}].content`);
});

assertNonEmptyString(data.contact?.title, 'contact.title');
assertNonEmptyString(data.contact?.panelTitle, 'contact.panelTitle');
assertNonEmptyArray(data.contact?.checklist, 'contact.checklist');

if (raw.includes('TODO_REQUIRED')) {
  console.warn('WARNING: content/siteContent.json still contains TODO_REQUIRED markers.');
}

console.log('content/siteContent.json validated successfully.');
