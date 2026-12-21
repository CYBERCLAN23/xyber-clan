import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import Page from '../../components/site/Page';
import FlowForm from '../../components/flow/FlowForm';
import FlowCard from '../../components/flow/FlowCard';
import { emptyPhone, phoneString, isEmpty } from '../../components/flow/utils';
import { useT, T } from '../../lib/content';
import { saveLead } from '../../lib/leads';
import { emailForm } from '../../lib/notify';
import copy from './copy';
import { EMAIL, WHATSAPP_PROJECT } from './data';

const PATHS = ['volunteer', 'ambassador', 'member'];
const SKILLS = ['dev', 'design', 'security', 'networks', 'data', 'content', 'events', 'learning'];
const STATUS = ['student', 'working', 'freelance', 'other'];

/** Join the clan (/join?as=volunteer|ambassador|member): volunteers, ambassadors and members. */
export default function JoinFlow() {
  const { tr, lang } = useT();
  const c = (copy[lang] || copy.en).join;
  const en = copy.en.join;
  const J = (k) => <T k={`flows.join.${k}`} fb={c[k]} />;
  const [params] = useSearchParams();

  const initialAnswers = useMemo(() => {
    const as = String(params.get('as') || '').toLowerCase();
    return { path: PATHS.includes(as) ? as : undefined, phone: emptyPhone() };
  }, [params]);

  const opts = (keys, group) => keys.map((k) => ({ value: k, label: c[group][k], text: c[group][k], sub: c[`${group}Sub`]?.[k] }));

  const steps = useMemo(() => [
    {
      id: 'path',
      kind: 'choice',
      label: c.pathLabel,
      title: J('pathTitle'),
      options: opts(PATHS, 'paths'),
    },
    {
      id: 'skills',
      kind: 'choice',
      multi: true,
      label: c.skillsLabel,
      title: J('skillsTitle'),
      help: J('skillsHelp'),
      options: opts(SKILLS, 'skills'),
      columns: 2,
    },
    {
      id: 'where',
      kind: 'group',
      label: c.whereTitle,
      title: J('whereTitle'),
      fields: [
        { id: 'place', kind: 'text', required: true, label: J('placeLabel'), labelText: c.placeLabel, placeholder: c.placePlaceholder, maxLength: 160 },
        { id: 'status', kind: 'chips', label: J('statusLabel'), labelText: c.statusLabel, options: opts(STATUS, 'status') },
      ],
    },
    {
      id: 'why',
      kind: 'group',
      label: c.whyTitle,
      title: J('whyTitle'),
      fields: [
        { id: 'motivation', kind: 'textarea', label: J('motivationLabel'), labelText: c.motivationLabel, placeholder: c.motivationPlaceholder, maxLength: 3000 },
        { id: 'links', kind: 'text', label: J('linksLabel'), labelText: c.linksLabel, placeholder: 'linkedin.com/in/… · github.com/…', maxLength: 300 },
      ],
    },
    {
      id: 'contact',
      kind: 'group',
      label: c.contactTitle,
      title: J('contactTitle'),
      help: J('contactHelp'),
      fields: [
        { id: 'name', kind: 'text', required: true, label: J('nameLabel'), labelText: c.nameLabel, autoComplete: 'name', maxLength: 120 },
        { id: 'phone', kind: 'phone', label: J('phoneLabel'), labelText: c.phoneLabel, placeholder: '6XX XX XX XX' },
        { id: 'email', kind: 'email', label: J('emailLabel'), labelText: c.emailLabel, placeholder: 'you@example.com', autoComplete: 'email' },
      ],
      validate: (a) => (isEmpty(a.phone) && isEmpty(a.email) ? { phone: tr('flows.join.errContact', c.errContact) } : null),
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
  ], [lang]);

  const skillsOf = (a, dict = c) => (Array.isArray(a.skills) ? a.skills.map((k) => dict.skills[k] || k) : []);

  const card = ({ answers: a, stamped }) => (
    <FlowCard
      variant="member"
      lang={lang}
      kicker={c.cardKicker}
      title={String(a.name || '').trim()}
      placeholder={c.cardPlaceholder}
      chips={[
        ...(a.path ? [{ text: c.paths[a.path], strong: true }] : []),
        ...skillsOf(a).map((text) => ({ text })),
      ]}
      rows={[
        { label: c.placeLabel, value: String(a.place || '').trim() },
        { label: c.statusLabel, value: c.status[a.status] || '' },
      ]}
      empty={c.cardEmpty}
      stamp={c.cardStamp}
      stamped={stamped}
    />
  );

  const subject = (a) => `[JOIN] ${en.paths[a.path] || 'Join'} · ${String(a.name || '').trim()}`;
  const message = (rows, a) => {
    let text = `*${subject(a)}*\n\n`;
    rows.forEach((r) => { text += `*${r.label}:* ${r.value || '—'}\n`; });
    return text;
  };

  const deliver = (rows, a) => emailForm({
    subject: subject(a),
    fromName: String(a.name || '').trim(),
    replyTo: String(a.email || '').trim(),
    rows: rows.map((r) => ({ label: r.label, value: r.value })),
  });

  const channels = [
    { kind: 'whatsapp', label: <T k="flowUi.sendWhatsApp" fb={tr('form.sendWhatsApp')} />, href: (rows, a) => `https://wa.me/${WHATSAPP_PROJECT}?text=${encodeURIComponent(message(rows, a))}` },
    { kind: 'email', label: <T k="flowUi.sendEmail" fb={tr('form.sendEmail')} />, href: (rows, a) => `mailto:${EMAIL}?subject=${encodeURIComponent(subject(a))}&body=${encodeURIComponent(message(rows, a))}` },
  ];

  const onSubmit = (rows, a, kind) =>
    saveLead('career', {
      type: a.path,
      name: a.name,
      email: a.email,
      phone: phoneString(a.phone),
      channel: kind,
      title: en.paths[a.path] || a.path,
      services: skillsOf(a, en).join(', '),
      details: rows.map((r) => [r.label, r.value]),
    });

  return (
    <Page title={tr('flows.join.metaTitle', c.metaTitle)} description={tr('flows.join.metaDescription', c.metaDescription)} footer={false} dock={false} menuAtTop>
      <FlowForm
        id="join"
        heading={J('heading')}
        steps={steps}
        initialAnswers={initialAnswers}
        intro={{ title: J('introTitle'), lead: J('introLead'), start: J('start') }}
        channels={channels}
        onSubmit={onSubmit}
        card={card}
        deliver={deliver}
        nextSteps={[J('next1'), J('next2'), J('next3')]}
        successName={(a) => String(a.name || '').trim().split(/\s+/)[0]}
      />
    </Page>
  );
}
