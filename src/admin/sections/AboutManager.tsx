'use client';

import {ExternalLink, FileText, Plus, RotateCcw} from 'lucide-react';
import type {
  AboutCollaborationItem,
  AboutCoreSkill,
  AboutEducationItem,
  AboutExperienceItem,
  AboutToolItem,
  CmsData,
} from '../../data/cmsTypes';
import {
  DEFAULT_CASUAL_PORTRAIT,
  DEFAULT_FORMAL_PORTRAIT,
} from '../../data/defaultCmsData';
import {
  AdminCard,
  AdminField,
  AdminInput,
  AdminTextarea,
  FileUploadButton,
  makeId,
  moveArrayItem,
  OrderControls,
  SaveChangesButton,
} from '../ui';

interface Props {
  token: string;
  draft: CmsData;
  saving: boolean;
  onChange: (next: CmsData) => void;
  onSave: (next?: CmsData) => Promise<void>;
  onToast: (message: string, type?: 'success' | 'error') => void;
}

export default function AboutManager({
  token,
  draft,
  saving,
  onChange,
  onSave,
  onToast,
}: Props) {
  const about = draft.about;
  const cv = draft.home.cv;

  const updateAbout = (patch: Partial<CmsData['about']>) => {
    onChange({...draft, about: {...about, ...patch}});
  };

  return (
    <div className="space-y-6">
      {/* Portraits (Formal Look & Casual Look) */}
      <AdminCard
        title="Portrait Images (3D Coin Flip)"
        subtitle="Separately upload or replace the Formal Look and Casual Look portraits shown on the About Me page."
        action={
          <SaveChangesButton saving={saving} onClick={() => void onSave()} />
        }
      >
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {/* Formal Look */}
          <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
            <p className="mb-3 text-sm font-semibold text-white">Formal Look</p>
            <div className="flex items-start gap-4">
              <div className="h-28 w-24 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-[#120e1f]">
                <img
                  src={about.formalPortraitUrl || DEFAULT_FORMAL_PORTRAIT}
                  alt="Formal Look preview"
                  className="h-full w-full object-contain object-bottom pt-1"
                />
              </div>
              <div className="flex-1 space-y-2.5">
                <FileUploadButton
                  token={token}
                  accept="image/png,image/jpeg,image/webp"
                  label="Upload Formal Look"
                  onUploaded={async (res) => {
                    const next: CmsData = {
                      ...draft,
                      about: {...about, formalPortraitUrl: res.url},
                    };
                    onChange(next);
                    await onSave(next);
                    onToast('Formal Look portrait updated.');
                  }}
                  onError={(msg) => onToast(msg, 'error')}
                  className="w-full"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateAbout({formalPortraitUrl: DEFAULT_FORMAL_PORTRAIT})
                  }
                  className="inline-flex min-h-9 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-white/10 px-3 text-xs text-zinc-400 hover:bg-white/10 hover:text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reset Default</span>
                </button>
              </div>
            </div>
          </div>

          {/* Casual Look */}
          <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
            <p className="mb-3 text-sm font-semibold text-white">Casual Look</p>
            <div className="flex items-start gap-4">
              <div className="h-28 w-24 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-[#120e1f]">
                <img
                  src={about.casualPortraitUrl || DEFAULT_CASUAL_PORTRAIT}
                  alt="Casual Look preview"
                  className="h-full w-full object-contain object-bottom pt-1"
                />
              </div>
              <div className="flex-1 space-y-2.5">
                <FileUploadButton
                  token={token}
                  accept="image/png,image/jpeg,image/webp"
                  label="Upload Casual Look"
                  onUploaded={async (res) => {
                    const next: CmsData = {
                      ...draft,
                      about: {...about, casualPortraitUrl: res.url},
                    };
                    onChange(next);
                    await onSave(next);
                    onToast('Casual Look portrait updated.');
                  }}
                  onError={(msg) => onToast(msg, 'error')}
                  className="w-full"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateAbout({casualPortraitUrl: DEFAULT_CASUAL_PORTRAIT})
                  }
                  className="inline-flex min-h-9 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-white/10 px-3 text-xs text-zinc-400 hover:bg-white/10 hover:text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reset Default</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </AdminCard>

      {/* Synced CV Upload */}
      <AdminCard
        title="CV / Resume (Synced with Home Page)"
        subtitle="Uploading a CV here updates both the About Me and Home page Download CV buttons automatically."
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-sm text-zinc-200">
            <FileText className="h-4 w-4 text-purple-300" aria-hidden="true" />
            <span>{cv.fileName || 'Default CV'}</span>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <FileUploadButton
              token={token}
              accept=".pdf,.doc,.docx,.txt"
              label="Upload New CV"
              onUploaded={async (res) => {
                const next: CmsData = {
                  ...draft,
                  home: {
                    ...draft.home,
                    cv: {
                      url: res.url,
                      fileName: res.fileName,
                      updatedAt: new Date().toISOString(),
                    },
                  },
                };
                onChange(next);
                await onSave(next);
                onToast('CV uploaded and synced with Home page.');
              }}
              onError={(msg) => onToast(msg, 'error')}
            />
            {cv.url && (
              <a
                href={cv.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-zinc-200 hover:bg-white/10"
              >
                <span>Open</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </AdminCard>

      {/* Job Experience */}
      <AdminCard
        title="Work Experience"
        subtitle="Add, edit, reorder, or remove roles displayed on About Me."
        action={
          <>
            <button
              type="button"
              onClick={() => {
                const item: AboutExperienceItem = {
                  id: makeId('exp'),
                  period: '2026 — Present',
                  role: 'New Role',
                  company: 'Company Name',
                  location: 'Dhaka',
                  details: 'Brief summary of responsibilities.',
                };
                updateAbout({workExperience: [...about.workExperience, item]});
              }}
              className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-white hover:bg-white/10"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add Role</span>
            </button>
            <SaveChangesButton saving={saving} onClick={() => void onSave()} />
          </>
        }
      >
        <div className="space-y-4">
          {about.workExperience.map((exp, idx) => (
            <div
              key={exp.id}
              className="rounded-xl border border-white/10 bg-white/[0.02] p-4"
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-white">
                  {exp.role} — {exp.company}
                </p>
                <OrderControls
                  index={idx}
                  length={about.workExperience.length}
                  onMove={(delta) =>
                    updateAbout({
                      workExperience: moveArrayItem(
                        about.workExperience,
                        idx,
                        delta,
                      ),
                    })
                  }
                  onDelete={() =>
                    updateAbout({
                      workExperience: about.workExperience.filter(
                        (_, i) => i !== idx,
                      ),
                    })
                  }
                />
              </div>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <AdminField label="Role Title">
                  <AdminInput
                    value={exp.role}
                    onChange={(e) =>
                      updateAbout({
                        workExperience: about.workExperience.map((r, i) =>
                          i === idx ? {...r, role: e.target.value} : r,
                        ),
                      })
                    }
                  />
                </AdminField>
                <AdminField label="Period">
                  <AdminInput
                    value={exp.period}
                    onChange={(e) =>
                      updateAbout({
                        workExperience: about.workExperience.map((r, i) =>
                          i === idx ? {...r, period: e.target.value} : r,
                        ),
                      })
                    }
                  />
                </AdminField>
                <AdminField label="Company">
                  <AdminInput
                    value={exp.company}
                    onChange={(e) =>
                      updateAbout({
                        workExperience: about.workExperience.map((r, i) =>
                          i === idx ? {...r, company: e.target.value} : r,
                        ),
                      })
                    }
                  />
                </AdminField>
                <AdminField label="Location">
                  <AdminInput
                    value={exp.location}
                    onChange={(e) =>
                      updateAbout({
                        workExperience: about.workExperience.map((r, i) =>
                          i === idx ? {...r, location: e.target.value} : r,
                        ),
                      })
                    }
                  />
                </AdminField>
                <div className="md:col-span-2">
                  <AdminField label="Details">
                    <AdminTextarea
                      rows={2}
                      value={exp.details}
                      onChange={(e) =>
                        updateAbout({
                          workExperience: about.workExperience.map((r, i) =>
                            i === idx ? {...r, details: e.target.value} : r,
                          ),
                        })
                      }
                    />
                  </AdminField>
                </div>
              </div>
            </div>
          ))}
        </div>
      </AdminCard>

      {/* Software Stack */}
      <AdminCard
        title="Tools & Software Stack"
        subtitle="Manage the tools grid shown on the About Me page."
        action={
          <>
            <button
              type="button"
              onClick={() => {
                const item: AboutToolItem = {
                  id: makeId('about-tool'),
                  code: 'Ap',
                  name: 'New Tool',
                  bg: 'bg-[#1f1938]',
                  text: 'text-purple-200',
                  ring: 'ring-purple-400/40',
                };
                updateAbout({toolsUsed: [...about.toolsUsed, item]});
              }}
              className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-white hover:bg-white/10"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add Tool</span>
            </button>
            <SaveChangesButton saving={saving} onClick={() => void onSave()} />
          </>
        }
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {about.toolsUsed.map((tool, idx) => (
            <div
              key={tool.id}
              className="rounded-xl border border-white/10 bg-white/[0.02] p-3.5"
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  {tool.imageUrl ? (
                    <img
                      src={tool.imageUrl}
                      alt={tool.name}
                      className="h-9 w-9 rounded-lg border border-white/15 object-contain p-0.5"
                    />
                  ) : (
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-lg ${tool.bg} ring-1 ${tool.ring}`}
                    >
                      <span
                        className={`font-display text-xs font-bold ${tool.text}`}
                      >
                        {tool.code}
                      </span>
                    </div>
                  )}
                  <span className="text-sm font-medium text-white">
                    {tool.name}
                  </span>
                </div>
                <OrderControls
                  index={idx}
                  length={about.toolsUsed.length}
                  onMove={(delta) =>
                    updateAbout({
                      toolsUsed: moveArrayItem(about.toolsUsed, idx, delta),
                    })
                  }
                  onDelete={() =>
                    updateAbout({
                      toolsUsed: about.toolsUsed.filter((_, i) => i !== idx),
                    })
                  }
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-2">
                  <AdminField label="Name">
                    <AdminInput
                      value={tool.name}
                      onChange={(e) =>
                        updateAbout({
                          toolsUsed: about.toolsUsed.map((t, i) =>
                            i === idx ? {...t, name: e.target.value} : t,
                          ),
                        })
                      }
                    />
                  </AdminField>
                </div>
                <AdminField label="Code">
                  <AdminInput
                    value={tool.code}
                    maxLength={3}
                    onChange={(e) =>
                      updateAbout({
                        toolsUsed: about.toolsUsed.map((t, i) =>
                          i === idx ? {...t, code: e.target.value} : t,
                        ),
                      })
                    }
                  />
                </AdminField>
              </div>
              <div className="mt-2.5 flex items-center gap-2">
                <FileUploadButton
                  token={token}
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  label="Upload Icon"
                  onUploaded={(res) => {
                    updateAbout({
                      toolsUsed: about.toolsUsed.map((t, i) =>
                        i === idx ? {...t, imageUrl: res.url} : t,
                      ),
                    });
                    onToast('Tool icon uploaded. Save to publish.');
                  }}
                  onError={(msg) => onToast(msg, 'error')}
                />
                {tool.imageUrl && (
                  <button
                    type="button"
                    onClick={() =>
                      updateAbout({
                        toolsUsed: about.toolsUsed.map((t, i) =>
                          i === idx ? {...t, imageUrl: ''} : t,
                        ),
                      })
                    }
                    className="cursor-pointer text-xs text-zinc-400 hover:text-white"
                  >
                    Clear Icon
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </AdminCard>

      {/* Core Skills */}
      <AdminCard
        title="Core Skills"
        subtitle="Manage the skill cards displayed on About Me."
        action={
          <>
            <button
              type="button"
              onClick={() => {
                const item: AboutCoreSkill = {
                  id: makeId('skill'),
                  title: 'New Skill',
                  summary: 'Describe your expertise here.',
                  focus: 'Topic 1 · Topic 2',
                };
                updateAbout({coreSkills: [...about.coreSkills, item]});
              }}
              className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-white hover:bg-white/10"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add Skill</span>
            </button>
            <SaveChangesButton saving={saving} onClick={() => void onSave()} />
          </>
        }
      >
        <div className="space-y-3">
          {about.coreSkills.map((skill, idx) => (
            <div
              key={skill.id}
              className="rounded-xl border border-white/10 bg-white/[0.02] p-4"
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-white">
                  {skill.title}
                </p>
                <OrderControls
                  index={idx}
                  length={about.coreSkills.length}
                  onMove={(delta) =>
                    updateAbout({
                      coreSkills: moveArrayItem(about.coreSkills, idx, delta),
                    })
                  }
                  onDelete={() =>
                    updateAbout({
                      coreSkills: about.coreSkills.filter((_, i) => i !== idx),
                    })
                  }
                />
              </div>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <AdminField label="Title">
                  <AdminInput
                    value={skill.title}
                    onChange={(e) =>
                      updateAbout({
                        coreSkills: about.coreSkills.map((s, i) =>
                          i === idx ? {...s, title: e.target.value} : s,
                        ),
                      })
                    }
                  />
                </AdminField>
                <AdminField label="Focus Tags">
                  <AdminInput
                    value={skill.focus}
                    onChange={(e) =>
                      updateAbout({
                        coreSkills: about.coreSkills.map((s, i) =>
                          i === idx ? {...s, focus: e.target.value} : s,
                        ),
                      })
                    }
                  />
                </AdminField>
                <div className="md:col-span-2">
                  <AdminField label="Summary">
                    <AdminTextarea
                      rows={2}
                      value={skill.summary}
                      onChange={(e) =>
                        updateAbout({
                          coreSkills: about.coreSkills.map((s, i) =>
                            i === idx ? {...s, summary: e.target.value} : s,
                          ),
                        })
                      }
                    />
                  </AdminField>
                </div>
              </div>
            </div>
          ))}
        </div>
      </AdminCard>

      {/* Projects & Collaborations */}
      <AdminCard
        title="Projects & Collaborations"
        subtitle="Manage featured collaboration cards shown on About Me."
        action={
          <>
            <button
              type="button"
              onClick={() => {
                const item: AboutCollaborationItem = {
                  id: makeId('collab'),
                  name: 'New Partner',
                  role: 'Digital Branding',
                  location: 'Dhaka',
                };
                updateAbout({collaborations: [...about.collaborations, item]});
              }}
              className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-white hover:bg-white/10"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add Entry</span>
            </button>
            <SaveChangesButton saving={saving} onClick={() => void onSave()} />
          </>
        }
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {about.collaborations.map((col, idx) => (
            <div
              key={col.id}
              className="rounded-xl border border-white/10 bg-white/[0.02] p-4"
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <p className="truncate text-sm font-semibold text-white">
                  {col.name}
                </p>
                <OrderControls
                  index={idx}
                  length={about.collaborations.length}
                  onMove={(delta) =>
                    updateAbout({
                      collaborations: moveArrayItem(
                        about.collaborations,
                        idx,
                        delta,
                      ),
                    })
                  }
                  onDelete={() =>
                    updateAbout({
                      collaborations: about.collaborations.filter(
                        (_, i) => i !== idx,
                      ),
                    })
                  }
                />
              </div>
              <div className="space-y-2.5">
                <AdminField label="Organization / Project Name">
                  <AdminInput
                    value={col.name}
                    onChange={(e) =>
                      updateAbout({
                        collaborations: about.collaborations.map((c, i) =>
                          i === idx ? {...c, name: e.target.value} : c,
                        ),
                      })
                    }
                  />
                </AdminField>
                <AdminField label="Role">
                  <AdminInput
                    value={col.role}
                    onChange={(e) =>
                      updateAbout({
                        collaborations: about.collaborations.map((c, i) =>
                          i === idx ? {...c, role: e.target.value} : c,
                        ),
                      })
                    }
                  />
                </AdminField>
                <AdminField label="Location">
                  <AdminInput
                    value={col.location}
                    onChange={(e) =>
                      updateAbout({
                        collaborations: about.collaborations.map((c, i) =>
                          i === idx ? {...c, location: e.target.value} : c,
                        ),
                      })
                    }
                  />
                </AdminField>
              </div>
            </div>
          ))}
        </div>
      </AdminCard>

      {/* Educational Qualifications */}
      <AdminCard
        title="Educational Qualifications"
        subtitle="Manage degrees and academic entries displayed on About Me."
        action={
          <>
            <button
              type="button"
              onClick={() => {
                const item: AboutEducationItem = {
                  id: makeId('edu'),
                  period: 'Passing Year: 2026',
                  degree: 'Degree Name',
                  institution: 'Institution Name',
                  meta: 'Board / GPA',
                };
                updateAbout({education: [...about.education, item]});
              }}
              className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-white hover:bg-white/10"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add Education</span>
            </button>
            <SaveChangesButton saving={saving} onClick={() => void onSave()} />
          </>
        }
      >
        <div className="space-y-3">
          {about.education.map((edu, idx) => (
            <div
              key={edu.id}
              className="rounded-xl border border-white/10 bg-white/[0.02] p-4"
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-white">{edu.degree}</p>
                <OrderControls
                  index={idx}
                  length={about.education.length}
                  onMove={(delta) =>
                    updateAbout({
                      education: moveArrayItem(about.education, idx, delta),
                    })
                  }
                  onDelete={() =>
                    updateAbout({
                      education: about.education.filter((_, i) => i !== idx),
                    })
                  }
                />
              </div>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <AdminField label="Degree / Certificate">
                  <AdminInput
                    value={edu.degree}
                    onChange={(e) =>
                      updateAbout({
                        education: about.education.map((item, i) =>
                          i === idx ? {...item, degree: e.target.value} : item,
                        ),
                      })
                    }
                  />
                </AdminField>
                <AdminField label="Period / Passing Year">
                  <AdminInput
                    value={edu.period}
                    onChange={(e) =>
                      updateAbout({
                        education: about.education.map((item, i) =>
                          i === idx ? {...item, period: e.target.value} : item,
                        ),
                      })
                    }
                  />
                </AdminField>
                <AdminField label="Institution">
                  <AdminInput
                    value={edu.institution}
                    onChange={(e) =>
                      updateAbout({
                        education: about.education.map((item, i) =>
                          i === idx
                            ? {...item, institution: e.target.value}
                            : item,
                        ),
                      })
                    }
                  />
                </AdminField>
                <AdminField label="Board / Result Meta">
                  <AdminInput
                    value={edu.meta}
                    onChange={(e) =>
                      updateAbout({
                        education: about.education.map((item, i) =>
                          i === idx ? {...item, meta: e.target.value} : item,
                        ),
                      })
                    }
                  />
                </AdminField>
              </div>
            </div>
          ))}
        </div>
      </AdminCard>
    </div>
  );
}
