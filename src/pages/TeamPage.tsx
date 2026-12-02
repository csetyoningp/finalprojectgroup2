import React from 'react';
import { Award, CheckCircle2, ImagePlus, Palette, Sparkles } from 'lucide-react';
import { TEAM_MEMBERS, TeamMember } from '../data/team';

/**
 * Automatically detects uploaded portrait photos in src/assets/team/ at build time
 * without causing broken image 404 requests when photos are not yet added.
 */
const portraitModules = import.meta.glob<string>(
  '../assets/team/*.{jpg,jpeg,png,webp}',
  { eager: true, import: 'default' },
);

function resolvePortraitUrl(memberId: string): string | null {
  for (const [path, url] of Object.entries(portraitModules)) {
    const filename = path.split('/').pop()?.toLowerCase() ?? '';
    if (filename.startsWith(`${memberId.toLowerCase()}.`)) {
      return url;
    }
  }
  return null;
}

const PortraitPlaceholder: React.FC<{ member: TeamMember }> = ({ member }) => {
  const realPhoto = resolvePortraitUrl(member.id);

  if (realPhoto) {
    return (
      <div
        className="relative h-56 w-full overflow-hidden rounded-2xl border-2"
        style={{ borderColor: member.colorHex }}
      >
        <img
          src={realPhoto}
          alt={`Portrait of ${member.name}`}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className="relative flex h-56 w-full flex-col items-center justify-center overflow-hidden rounded-2xl border"
      style={{
        borderColor: `${member.colorHex}99`,
        background: `linear-gradient(145deg, ${member.colorHex}28 0%, #FFFFFF 58%, ${member.colorHex}45 100%)`,
      }}
    >
      {/* Subtle Graph Motif Background */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
        viewBox="0 0 320 220"
        fill="none"
        aria-hidden="true"
      >
        <line x1="45" y1="45" x2="160" y2="110" stroke={member.colorHex} strokeWidth="2" />
        <line x1="275" y1="55" x2="160" y2="110" stroke={member.colorHex} strokeWidth="2" />
        <line x1="70" y1="185" x2="160" y2="110" stroke={member.colorHex} strokeWidth="2" />
        <line x1="255" y1="175" x2="160" y2="110" stroke={member.colorHex} strokeWidth="2" />
        <circle cx="45" cy="45" r="7" fill={member.colorHex} />
        <circle cx="275" cy="55" r="6" fill={member.colorHex} />
        <circle cx="70" cy="185" r="5" fill={member.colorHex} />
        <circle cx="255" cy="175" r="7" fill={member.colorHex} />
      </svg>

      {/* Editorial Monogram Medallion */}
      <div
        className="relative flex h-24 w-24 items-center justify-center rounded-full border-4 border-white text-2xl font-extrabold shadow-lg"
        style={{
          backgroundColor: member.colorHex,
          color: member.textOnAccent,
        }}
      >
        {member.initials}
      </div>

      <span className="relative mt-3 rounded-full bg-white/90 px-3 py-1 text-[10px] font-bold tracking-wide text-[#4C3E48] shadow-xs">
        Portrait Placeholder · {member.id}.jpg
      </span>
    </div>
  );
};

export const TeamPage: React.FC = () => {
  return (
    <div className="space-y-8 pb-8">
      {/* Header */}
      <section className="glass-panel relative overflow-hidden rounded-3xl p-6 sm:p-8">
        <div className="pointer-events-none absolute -top-20 -right-20 h-60 w-60 rounded-full bg-[#F2AEBC]/30 blur-3xl" />
        <div className="relative flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#F2DCDB] px-3.5 py-1 text-[11px] font-bold tracking-[0.14em] text-[#6C0820] uppercase">
              <Sparkles className="h-3.5 w-3.5" />
              Group 2 · Discrete Mathematics
            </div>
            <h1 className="mt-3 text-3xl font-extrabold text-[#1F1720] sm:text-4xl">
              Meet Our Project Team
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#4C3E48]">
              Three students collaborating across discrete graph theory, Graph Neural Network simulation, and interactive educational software design. Each profile carries its author’s signature identity color.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-2xl border border-[#6C0820]/12 bg-white/90 px-4 py-2.5 text-xs font-semibold text-[#3D5D91]">
            <Palette className="h-4 w-4 text-[#6C0820]" />
            <span>3 Individual Identity Palettes</span>
          </div>
        </div>
      </section>

      {/* Member Profile Cards */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {TEAM_MEMBERS.map((member, index) => (
          <article
            key={member.id}
            className="glass-panel group relative flex flex-col overflow-hidden rounded-3xl p-5 transition-all hover:-translate-y-1 hover:shadow-xl"
          >
            {/* Top Signature Color Strip */}
            <div
              className="absolute top-0 right-0 left-0 h-2"
              style={{ backgroundColor: member.colorHex }}
            />

            <div className="pt-2">
              <PortraitPlaceholder member={member} />
            </div>

            <div className="mt-5 flex flex-1 flex-col">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold text-[#3D5D91]">
                  Member 0{index + 1}
                </span>
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold shadow-xs"
                  style={{
                    backgroundColor: member.colorHex,
                    color: member.textOnAccent,
                  }}
                >
                  {member.colorName} ({member.colorHex})
                </span>
              </div>

              <h2 className="mt-3 text-xl font-extrabold text-[#1F1720]">
                {member.name}
              </h2>

              <div className="mt-1.5 inline-flex w-fit items-center gap-1.5 rounded-lg bg-[#FAF2F2] px-2.5 py-1 font-mono text-xs font-bold text-[#6C0820]">
                <Award className="h-3.5 w-3.5" />
                Student ID: {member.studentId}
              </div>

              <p className="mt-3 text-xs font-bold text-[#3D5D91]">
                {member.role}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#4C3E48]">
                {member.bio}
              </p>

              <div className="mt-4 flex-1 border-t border-[#6C0820]/10 pt-3.5">
                <p className="text-[10px] font-bold tracking-wider text-[#6C0820] uppercase">
                  Key Contributions
                </p>
                <ul className="mt-2 space-y-1.5 text-xs text-[#352A33]">
                  {member.contributions.map((c) => (
                    <li key={c} className="flex items-start gap-2">
                      <CheckCircle2
                        className="mt-0.5 h-3.5 w-3.5 shrink-0"
                        style={{
                          color:
                            member.colorHex === '#C62845'
                              ? '#C62845'
                              : '#3D5D91',
                        }}
                      />
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </article>
        ))}
      </section>

      {/* Instructions for Adding Real Portrait Photos */}
      <section className="glass-misty flex flex-col items-start justify-between gap-4 rounded-2xl p-5 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#6C0820] shadow-xs">
            <ImagePlus className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#1F1720]">
              How to Insert Original Portrait Photographs
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#4C3E48]">
              Place the three original photographs in{' '}
              <code className="rounded bg-white px-1.5 py-0.5 font-mono text-[11px] font-bold text-[#6C0820]">
                src/assets/team/
              </code>{' '}
              named{' '}
              <code className="font-mono font-semibold text-[#3D5D91]">
                citra.jpg
              </code>
              ,{' '}
              <code className="font-mono font-semibold text-[#3D5D91]">
                elfiandra.jpg
              </code>
              , and{' '}
              <code className="font-mono font-semibold text-[#3D5D91]">
                rachel.jpg
              </code>
              . The application will automatically detect and display them without modifying any code.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
