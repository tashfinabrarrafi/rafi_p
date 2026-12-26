'use client';

import {Film, Image as ImageIcon, Plus, Trash2} from 'lucide-react';
import {useState} from 'react';
import type {CmsData, ShowcaseCardItem} from '../../data/cmsTypes';
import type {
  PortfolioCategoryId,
  PortfolioProject,
} from '../../data/portfolioData';
import {
  AdminCard,
  AdminField,
  AdminInput,
  AdminSelect,
  AdminTextarea,
  FileUploadButton,
  makeId,
  moveArrayItem,
  OrderControls,
  SaveChangesButton,
} from '../ui';

const ACCENT_PRESETS = [
  {
    value: 'from-violet-600/40 via-fuchsia-600/25 to-[#120d21]',
    label: 'Violet / Fuchsia',
  },
  {
    value: 'from-purple-600/35 via-indigo-700/25 to-[#110e1f]',
    label: 'Purple / Indigo',
  },
  {
    value: 'from-sky-500/35 via-indigo-700/30 to-[#0c0e1c]',
    label: 'Sky / Indigo',
  },
  {
    value: 'from-amber-500/35 via-rose-600/25 to-[#160e1f]',
    label: 'Amber / Rose',
  },
  {
    value: 'from-teal-500/35 via-cyan-700/25 to-[#0b151e]',
    label: 'Teal / Cyan',
  },
  {
    value: 'from-slate-500/35 via-zinc-700/25 to-[#111019]',
    label: 'Neutral Slate',
  },
];

type PortfolioTab = 'carousel' | PortfolioCategoryId;

interface Props {
  token: string;
  draft: CmsData;
  saving: boolean;
  onChange: (next: CmsData) => void;
  onSave: (next?: CmsData) => Promise<void>;
  onToast: (message: string, type?: 'success' | 'error') => void;
}

export default function PortfolioManager({
  token,
  draft,
  saving,
  onChange,
  onSave,
  onToast,
}: Props) {
  const [activeTab, setActiveTab] = useState<PortfolioTab>('carousel');
  const [newHeading, setNewHeading] = useState('');
  const [expandedProjectId, setExpandedProjectId] = useState<string | null>(
    null,
  );

  const showcaseCards = draft.portfolio.showcaseCards;
  const categories = draft.portfolio.categories;
  const activeCategory =
    activeTab === 'carousel'
      ? null
      : categories.find((cat) => cat.id === activeTab) ?? null;

  const updateShowcaseCard = (
    idx: number,
    patch: Partial<ShowcaseCardItem>,
  ) => {
    const nextCards = showcaseCards.map((c, i) =>
      i === idx ? {...c, ...patch} : c,
    );
    onChange({
      ...draft,
      portfolio: {...draft.portfolio, showcaseCards: nextCards},
    });
  };

  const updateCategory = (
    catId: PortfolioCategoryId,
    updater: (
      cat: CmsData['portfolio']['categories'][number],
    ) => CmsData['portfolio']['categories'][number],
  ) => {
    const nextCategories = categories.map((cat) =>
      cat.id === catId ? updater(cat) : cat,
    );
    onChange({
      ...draft,
      portfolio: {...draft.portfolio, categories: nextCategories},
    });
  };

  const handleRenameHeading = (
    catId: PortfolioCategoryId,
    oldName: string,
    nextName: string,
  ) => {
    updateCategory(catId, (cat) => ({
      ...cat,
      subCategories: cat.subCategories.map((h) =>
        h === oldName ? nextName : h,
      ),
      projects: cat.projects.map((p) =>
        p.subCategory === oldName ? {...p, subCategory: nextName} : p,
      ),
    }));
  };

  const handleAddHeading = (catId: PortfolioCategoryId) => {
    const clean = newHeading.trim();
    if (!clean) return;
    updateCategory(catId, (cat) => {
      if (cat.subCategories.includes(clean)) {
        onToast('That section heading already exists.', 'error');
        return cat;
      }
      return {
        ...cat,
        subCategories: [...cat.subCategories, clean],
      };
    });
    setNewHeading('');
  };

  const handleDeleteHeading = (catId: PortfolioCategoryId, heading: string) => {
    updateCategory(catId, (cat) => ({
      ...cat,
      subCategories: cat.subCategories.filter((h) => h !== heading),
      projects: cat.projects.filter((p) => p.subCategory !== heading),
    }));
  };

  const handleAddProject = (catId: PortfolioCategoryId, heading: string) => {
    const id = makeId(catId);
    const project: PortfolioProject = {
      id,
      title: 'New Project',
      subCategory: heading,
      client: 'Client Name',
      year: String(new Date().getFullYear()),
      deliverables: 'Key Deliverables',
      tools:
        catId === 'video-editing'
          ? 'Filmora · CapCut'
          : catId === 'ui-ux'
            ? 'Figma'
            : 'Adobe Illustrator · Adobe Photoshop',
      summary: 'Brief description of the project.',
      outcome: 'Key focus and visual result.',
      isLogo: heading.toLowerCase().includes('logo'),
      visualVariant:
        catId === 'video-editing'
          ? 'reels-cut'
          : catId === 'ui-ux'
            ? 'design-system'
            : catId === 'branding'
              ? 'monogram-grid'
              : 'poster-grid',
      accentGradient: ACCENT_PRESETS[0].value,
    };
    updateCategory(catId, (cat) => ({
      ...cat,
      projects: [...cat.projects, project],
    }));
    setExpandedProjectId(id);
  };

  const handleUpdateProject = (
    catId: PortfolioCategoryId,
    projectId: string,
    patch: Partial<PortfolioProject>,
  ) => {
    updateCategory(catId, (cat) => ({
      ...cat,
      projects: cat.projects.map((p) =>
        p.id === projectId ? {...p, ...patch} : p,
      ),
    }));
  };

  const handleDeleteProject = (
    catId: PortfolioCategoryId,
    projectId: string,
  ) => {
    updateCategory(catId, (cat) => ({
      ...cat,
      projects: cat.projects.filter((p) => p.id !== projectId),
    }));
    if (expandedProjectId === projectId) {
      setExpandedProjectId(null);
    }
  };

  const handleMoveProject = (
    catId: PortfolioCategoryId,
    heading: string,
    indexInHeading: number,
    delta: -1 | 1,
  ) => {
    updateCategory(catId, (cat) => {
      const group = cat.projects.filter((p) => p.subCategory === heading);
      const others = cat.projects.filter((p) => p.subCategory !== heading);
      const moved = moveArrayItem(group, indexInHeading, delta);
      return {...cat, projects: [...others, ...moved]};
    });
  };

  const tabs: {id: PortfolioTab; label: string}[] = [
    {id: 'carousel', label: '5-Card Carousel'},
    {id: 'graphic-design', label: 'Graphic Design'},
    {id: 'video-editing', label: 'Video Editing'},
    {id: 'ui-ux', label: 'UI/UX'},
    {id: 'branding', label: 'Branding'},
  ];

  return (
    <div className="space-y-6">
      {/* Sub-navigation tabs inside Portfolio Manager */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#0e0c18]/90 p-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setExpandedProjectId(null);
                }}
                className={`min-h-9 cursor-pointer rounded-xl px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-white text-[#0a0912]'
                    : 'text-zinc-300 hover:bg-white/[0.06] hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
        <SaveChangesButton saving={saving} onClick={() => void onSave()} />
      </div>

      {/* Featured 5-Card Carousel */}
      {activeTab === 'carousel' && (
        <AdminCard
          title="Featured 5-Card Interactive Carousel"
          subtitle="Edit, replace images, or reorder the 5 featured cards displayed at the top of the Portfolio page."
          action={
            <SaveChangesButton saving={saving} onClick={() => void onSave()} />
          }
        >
          <div className="space-y-4">
            {showcaseCards.map((card, idx) => (
              <div
                key={card.id}
                className="rounded-xl border border-white/10 bg-white/[0.02] p-4"
              >
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {card.image ? (
                      <img
                        src={card.image}
                        alt={card.title}
                        className="h-12 w-16 rounded-lg border border-white/15 object-cover"
                      />
                    ) : (
                      <div className="flex h-12 w-16 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-zinc-500">
                        <ImageIcon className="h-4 w-4" aria-hidden="true" />
                      </div>
                    )}
                    <div>
                      <p className="text-sm font-semibold text-white">
                        Slide #{idx + 1}: {card.title}
                      </p>
                      <p className="text-xs text-purple-300/90">
                        {card.discipline}
                      </p>
                    </div>
                  </div>
                  <OrderControls
                    index={idx}
                    length={showcaseCards.length}
                    onMove={(delta) =>
                      onChange({
                        ...draft,
                        portfolio: {
                          ...draft.portfolio,
                          showcaseCards: moveArrayItem(
                            showcaseCards,
                            idx,
                            delta,
                          ),
                        },
                      })
                    }
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <AdminField label="Card Title">
                    <AdminInput
                      value={card.title}
                      onChange={(e) =>
                        updateShowcaseCard(idx, {title: e.target.value})
                      }
                    />
                  </AdminField>
                  <AdminField label="Discipline Label">
                    <AdminInput
                      value={card.discipline}
                      onChange={(e) =>
                        updateShowcaseCard(idx, {discipline: e.target.value})
                      }
                    />
                  </AdminField>
                  <div className="md:col-span-2">
                    <AdminField label="Caption">
                      <AdminInput
                        value={card.caption}
                        onChange={(e) =>
                          updateShowcaseCard(idx, {caption: e.target.value})
                        }
                      />
                    </AdminField>
                  </div>
                  <div className="md:col-span-2">
                    <AdminField label="Image URL (or Upload Below)">
                      <div className="flex flex-wrap gap-2">
                        <div className="min-w-[200px] flex-1">
                          <AdminInput
                            value={card.image}
                            onChange={(e) =>
                              updateShowcaseCard(idx, {image: e.target.value})
                            }
                            placeholder="/api/uploads/... or https://..."
                          />
                        </div>
                        <FileUploadButton
                          token={token}
                          accept="image/png,image/jpeg,image/webp,image/gif"
                          label="Upload Image"
                          onUploaded={(res) => {
                            updateShowcaseCard(idx, {image: res.url});
                            onToast(
                              'Carousel image uploaded. Click Save Changes to publish.',
                            );
                          }}
                          onError={(msg) => onToast(msg, 'error')}
                        />
                      </div>
                    </AdminField>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </AdminCard>
      )}

      {/* Individual Category Editor */}
      {activeCategory && (
        <div className="space-y-6">
          <AdminCard
            title={`${activeCategory.title} — Overview & Headings`}
            subtitle="Rename, add, reorder, or remove section headings. Uploaded images and videos automatically keep their natural aspect ratio in the Masonry grid."
            action={
              <SaveChangesButton saving={saving} onClick={() => void onSave()} />
            }
          >
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <AdminField label="Category Subtitle (Card Preview)">
                <AdminInput
                  value={activeCategory.shortSubtitle}
                  onChange={(e) =>
                    updateCategory(activeCategory.id, (cat) => ({
                      ...cat,
                      shortSubtitle: e.target.value,
                    }))
                  }
                />
              </AdminField>
              <AdminField label="Category Overview">
                <AdminInput
                  value={activeCategory.overview}
                  onChange={(e) =>
                    updateCategory(activeCategory.id, (cat) => ({
                      ...cat,
                      overview: e.target.value,
                    }))
                  }
                />
              </AdminField>
            </div>

            <div className="mt-5 border-t border-white/[0.08] pt-5">
              <p className="mb-3 text-xs font-semibold tracking-wide text-zinc-300 uppercase">
                Section Headings
              </p>
              <div className="space-y-2.5">
                {activeCategory.subCategories.map((heading, hIdx) => {
                  const count = activeCategory.projects.filter(
                    (p) => p.subCategory === heading,
                  ).length;
                  return (
                    <div
                      key={hIdx}
                      className="flex flex-wrap items-center gap-2 rounded-xl border border-white/10 bg-white/[0.02] p-2.5"
                    >
                      <div className="min-w-[180px] flex-1">
                        <AdminInput
                          value={heading}
                          onChange={(e) =>
                            handleRenameHeading(
                              activeCategory.id,
                              heading,
                              e.target.value,
                            )
                          }
                          aria-label={`Rename section heading ${heading}`}
                        />
                      </div>
                      <span className="rounded-lg bg-white/[0.05] px-2.5 py-1 text-xs text-zinc-400 tabular-nums">
                        {count} {count === 1 ? 'card' : 'cards'}
                      </span>
                      <OrderControls
                        index={hIdx}
                        length={activeCategory.subCategories.length}
                        onMove={(delta) =>
                          updateCategory(activeCategory.id, (cat) => ({
                            ...cat,
                            subCategories: moveArrayItem(
                              cat.subCategories,
                              hIdx,
                              delta,
                            ),
                          }))
                        }
                        onDelete={() =>
                          handleDeleteHeading(activeCategory.id, heading)
                        }
                      />
                    </div>
                  );
                })}
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                <div className="min-w-[200px] flex-1">
                  <AdminInput
                    value={newHeading}
                    onChange={(e) => setNewHeading(e.target.value)}
                    placeholder={
                      activeCategory.id === 'ui-ux'
                        ? 'Add new project heading (e.g. Project 5)'
                        : activeCategory.id === 'branding'
                          ? 'Add new company heading (e.g. Company 5)'
                          : 'Add new section heading...'
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddHeading(activeCategory.id);
                      }
                    }}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => handleAddHeading(activeCategory.id)}
                  className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-purple-300/35 bg-purple-500/15 px-4 py-2 text-xs font-semibold text-purple-100 transition-colors hover:bg-purple-500/25"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add Heading</span>
                </button>
              </div>
            </div>
          </AdminCard>

          {/* Cards inside each heading */}
          {activeCategory.subCategories.map((heading, hIdx) => {
            const projectsInSection = activeCategory.projects.filter(
              (p) => p.subCategory === heading,
            );

            return (
              <AdminCard
                key={hIdx}
                title={heading}
                subtitle={`${projectsInSection.length} project ${
                  projectsInSection.length === 1 ? 'card' : 'cards'
                } in this section.`}
                action={
                  <button
                    type="button"
                    onClick={() => handleAddProject(activeCategory.id, heading)}
                    className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-white/10"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add Card</span>
                  </button>
                }
              >
                {projectsInSection.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-white/15 p-6 text-center text-xs text-zinc-400">
                    No cards in this section yet. Click &ldquo;Add Card&rdquo;
                    to create one.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {projectsInSection.map((project, pIdx) => {
                      const isExpanded = expandedProjectId === project.id;
                      return (
                        <div
                          key={project.id}
                          className="rounded-xl border border-white/10 bg-white/[0.02] p-4"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex min-w-0 items-center gap-3">
                              {project.video ? (
                                <div className="flex h-12 w-14 shrink-0 items-center justify-center rounded-lg border border-purple-400/30 bg-purple-500/15 text-purple-200">
                                  <Film className="h-4 w-4" aria-hidden="true" />
                                </div>
                              ) : project.image ? (
                                <img
                                  src={project.image}
                                  alt={project.title}
                                  className="h-12 w-14 shrink-0 rounded-lg border border-white/15 bg-black/40 object-contain"
                                />
                              ) : (
                                <div className="flex h-12 w-14 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-zinc-500">
                                  <ImageIcon
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                  />
                                </div>
                              )}
                              <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-white">
                                  {project.title}
                                </p>
                                <p className="truncate text-xs text-zinc-400">
                                  {project.client} · {project.year}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedProjectId(
                                    isExpanded ? null : project.id,
                                  )
                                }
                                className="min-h-8 cursor-pointer rounded-lg border border-white/15 bg-white/[0.04] px-3 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/10 hover:text-white"
                              >
                                {isExpanded ? 'Collapse' : 'Edit'}
                              </button>
                              <OrderControls
                                index={pIdx}
                                length={projectsInSection.length}
                                onMove={(delta) =>
                                  handleMoveProject(
                                    activeCategory.id,
                                    heading,
                                    pIdx,
                                    delta,
                                  )
                                }
                                onDelete={() =>
                                  handleDeleteProject(
                                    activeCategory.id,
                                    project.id,
                                  )
                                }
                              />
                            </div>
                          </div>

                          {isExpanded && (
                            <div className="mt-4 space-y-4 border-t border-white/[0.08] pt-4">
                              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                                <AdminField label="Project Title">
                                  <AdminInput
                                    value={project.title}
                                    onChange={(e) =>
                                      handleUpdateProject(
                                        activeCategory.id,
                                        project.id,
                                        {title: e.target.value},
                                      )
                                    }
                                  />
                                </AdminField>
                                <AdminField label="Section Heading">
                                  <AdminSelect
                                    value={project.subCategory}
                                    onChange={(e) =>
                                      handleUpdateProject(
                                        activeCategory.id,
                                        project.id,
                                        {subCategory: e.target.value},
                                      )
                                    }
                                  >
                                    {activeCategory.subCategories.map((opt) => (
                                      <option key={opt} value={opt}>
                                        {opt}
                                      </option>
                                    ))}
                                  </AdminSelect>
                                </AdminField>
                                <AdminField label="Client">
                                  <AdminInput
                                    value={project.client}
                                    onChange={(e) =>
                                      handleUpdateProject(
                                        activeCategory.id,
                                        project.id,
                                        {client: e.target.value},
                                      )
                                    }
                                  />
                                </AdminField>
                                <AdminField label="Year">
                                  <AdminInput
                                    value={project.year}
                                    onChange={(e) =>
                                      handleUpdateProject(
                                        activeCategory.id,
                                        project.id,
                                        {year: e.target.value},
                                      )
                                    }
                                  />
                                </AdminField>
                                <AdminField label="Deliverables">
                                  <AdminInput
                                    value={project.deliverables}
                                    onChange={(e) =>
                                      handleUpdateProject(
                                        activeCategory.id,
                                        project.id,
                                        {deliverables: e.target.value},
                                      )
                                    }
                                  />
                                </AdminField>
                                <AdminField label="Tools Used">
                                  <AdminInput
                                    value={project.tools}
                                    onChange={(e) =>
                                      handleUpdateProject(
                                        activeCategory.id,
                                        project.id,
                                        {tools: e.target.value},
                                      )
                                    }
                                  />
                                </AdminField>
                                <div className="md:col-span-2">
                                  <AdminField label="Summary / Details">
                                    <AdminTextarea
                                      rows={2}
                                      value={project.summary}
                                      onChange={(e) =>
                                        handleUpdateProject(
                                          activeCategory.id,
                                          project.id,
                                          {summary: e.target.value},
                                        )
                                      }
                                    />
                                  </AdminField>
                                </div>
                                <div className="md:col-span-2">
                                  <AdminField label="Result / Focus">
                                    <AdminTextarea
                                      rows={2}
                                      value={project.outcome}
                                      onChange={(e) =>
                                        handleUpdateProject(
                                          activeCategory.id,
                                          project.id,
                                          {outcome: e.target.value},
                                        )
                                      }
                                    />
                                  </AdminField>
                                </div>
                              </div>

                              {/* Media Upload Section (Auto Aspect Ratio) */}
                              <div className="rounded-xl border border-white/10 bg-[#0b0915] p-4">
                                <p className="mb-3 text-xs font-semibold text-zinc-200">
                                  Media (Auto Aspect Ratio Preserved)
                                </p>
                                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                                  <AdminField label="Image / Thumbnail URL">
                                    <AdminInput
                                      value={project.image || ''}
                                      onChange={(e) =>
                                        handleUpdateProject(
                                          activeCategory.id,
                                          project.id,
                                          {
                                            image: e.target.value,
                                            visualVariant: e.target.value
                                              ? 'photo'
                                              : project.visualVariant,
                                          },
                                        )
                                      }
                                      placeholder="/api/uploads/... or https://..."
                                    />
                                  </AdminField>
                                  <AdminField label="Video URL (Optional)">
                                    <AdminInput
                                      value={project.video || ''}
                                      onChange={(e) =>
                                        handleUpdateProject(
                                          activeCategory.id,
                                          project.id,
                                          {video: e.target.value},
                                        )
                                      }
                                      placeholder="/api/uploads/... or https://..."
                                    />
                                  </AdminField>
                                  <AdminField label="Video Poster Image URL (Optional)">
                                    <AdminInput
                                      value={project.poster || ''}
                                      onChange={(e) =>
                                        handleUpdateProject(
                                          activeCategory.id,
                                          project.id,
                                          {poster: e.target.value},
                                        )
                                      }
                                      placeholder="/api/uploads/..."
                                    />
                                  </AdminField>
                                  <AdminField label="Card Background Tone">
                                    <AdminSelect
                                      value={project.accentGradient}
                                      onChange={(e) =>
                                        handleUpdateProject(
                                          activeCategory.id,
                                          project.id,
                                          {accentGradient: e.target.value},
                                        )
                                      }
                                    >
                                      {ACCENT_PRESETS.map((preset) => (
                                        <option
                                          key={preset.value}
                                          value={preset.value}
                                        >
                                          {preset.label}
                                        </option>
                                      ))}
                                    </AdminSelect>
                                  </AdminField>
                                </div>

                                <div className="mt-3 flex flex-wrap items-center gap-2.5">
                                  <FileUploadButton
                                    token={token}
                                    accept="image/png,image/jpeg,image/webp,image/gif"
                                    label="Upload Image / Thumbnail"
                                    onUploaded={(res) => {
                                      handleUpdateProject(
                                        activeCategory.id,
                                        project.id,
                                        {
                                          image: res.url,
                                          imageAlt: project.title,
                                          poster: project.video
                                            ? res.url
                                            : project.poster,
                                          visualVariant: 'photo',
                                        },
                                      );
                                      onToast(
                                        'Image uploaded. Click Save Changes to publish.',
                                      );
                                    }}
                                    onError={(msg) => onToast(msg, 'error')}
                                  />
                                  <FileUploadButton
                                    token={token}
                                    accept="video/mp4,video/webm,video/quicktime"
                                    label="Upload Video (MP4 / WEBM / MOV)"
                                    onUploaded={(res) => {
                                      handleUpdateProject(
                                        activeCategory.id,
                                        project.id,
                                        {
                                          video: res.url,
                                          visualVariant: 'photo',
                                        },
                                      );
                                      onToast(
                                        'Video uploaded. Click Save Changes to publish.',
                                      );
                                    }}
                                    onError={(msg) => onToast(msg, 'error')}
                                  />
                                  {(project.image || project.video) && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleUpdateProject(
                                          activeCategory.id,
                                          project.id,
                                          {image: '', video: '', poster: ''},
                                        )
                                      }
                                      className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-white/10 px-3 text-xs text-zinc-400 hover:bg-white/10 hover:text-white"
                                    >
                                      <Trash2
                                        className="h-3.5 w-3.5"
                                        aria-hidden="true"
                                      />
                                      <span>Clear Media</span>
                                    </button>
                                  )}
                                </div>

                                <label className="mt-3 flex cursor-pointer items-center gap-2 text-xs text-zinc-300">
                                  <input
                                    type="checkbox"
                                    checked={Boolean(project.isLogo)}
                                    onChange={(e) =>
                                      handleUpdateProject(
                                        activeCategory.id,
                                        project.id,
                                        {isLogo: e.target.checked},
                                      )
                                    }
                                    className="h-4 w-4 rounded border-white/20 bg-white/5 accent-purple-500"
                                  />
                                  <span>
                                    Logo presentation (square padded fit so logo
                                    never crops)
                                  </span>
                                </label>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </AdminCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
