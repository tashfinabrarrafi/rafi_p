'use client';

import {ExternalLink, FileText, Plus, RotateCcw} from 'lucide-react';
import {
  SOCIAL_PLATFORM_OPTIONS,
  SocialIcon,
} from '../../components/SocialIcons';
import {renderHomeToolIcon} from '../../components/ToolStrip';
import type {
  CmsData,
  HomeToolIconPreset,
  HomeToolItem,
  SocialLinkItem,
  SocialPlatformId,
} from '../../data/cmsTypes';
import {
  AdminCard,
  AdminField,
  AdminInput,
  AdminSelect,
  FileUploadButton,
  makeId,
  moveArrayItem,
  OrderControls,
  SaveChangesButton,
} from '../ui';

const ICON_PRESETS: {value: HomeToolIconPreset; label: string}[] = [
  {value: 'illustrator', label: 'Adobe Illustrator (Ai)'},
  {value: 'photoshop', label: 'Adobe Photoshop (Ps)'},
  {value: 'indesign', label: 'Adobe InDesign (Id)'},
  {value: 'figma', label: 'Figma'},
  {value: 'canva', label: 'Canva'},
  {value: 'filmora', label: 'Filmora'},
  {value: 'capcut', label: 'CapCut'},
  {value: 'meta-suite', label: 'Meta Business Suite'},
  {value: 'meta-ads', label: 'Meta Ads Manager'},
  {value: 'word', label: 'Microsoft Word'},
  {value: 'excel', label: 'Microsoft Excel'},
  {value: 'powerpoint', label: 'Microsoft PowerPoint'},
  {value: 'custom', label: 'Custom Badge / Image'},
];

interface Props {
  token: string;
  draft: CmsData;
  saving: boolean;
  onChange: (next: CmsData) => void;
  onSave: (next?: CmsData) => Promise<void>;
  onToast: (message: string, type?: 'success' | 'error') => void;
}

export default function HomeFooterManager({
  token,
  draft,
  saving,
  onChange,
  onSave,
  onToast,
}: Props) {
  const cv = draft.home.cv;
  const tools = draft.home.tools;
  const footerLinks = draft.footer.socialLinks;

  const updateCv = (patch: Partial<CmsData['home']['cv']>) => {
    onChange({
      ...draft,
      home: {
        ...draft.home,
        cv: {...cv, ...patch},
      },
    });
  };

  const updateTool = (idx: number, patch: Partial<HomeToolItem>) => {
    const nextTools = tools.map((t, i) => (i === idx ? {...t, ...patch} : t));
    onChange({...draft, home: {...draft.home, tools: nextTools}});
  };

  const addTool = () => {
    const nextTools: HomeToolItem[] = [
      ...tools,
      {
        id: makeId('tool'),
        title: 'New App',
        iconPreset: 'custom',
        customCode: 'Ap',
        customBg: 'bg-[#1f1938]',
        customText: 'text-purple-200',
      },
    ];
    onChange({...draft, home: {...draft.home, tools: nextTools}});
  };

  const updateFooterLink = (idx: number, patch: Partial<SocialLinkItem>) => {
    const nextLinks = footerLinks.map((item, i) =>
      i === idx ? {...item, ...patch} : item,
    );
    onChange({...draft, footer: {socialLinks: nextLinks}});
  };

  const addFooterLink = () => {
    const nextLinks: SocialLinkItem[] = [
      ...footerLinks,
      {
        id: makeId('footer'),
        platform: 'website',
        label: 'Website',
        url: 'https://',
      },
    ];
    onChange({...draft, footer: {socialLinks: nextLinks}});
  };

  return (
    <div className="space-y-6">
      {/* CV Upload / Replacement (synced with About Me) */}
      <AdminCard
        title="CV / Resume File"
        subtitle="Synced automatically with the Download CV button on both the Home page and the About Me page."
        action={
          <SaveChangesButton saving={saving} onClick={() => void onSave()} />
        }
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <AdminField
            label="Download Filename"
            hint="Used when visitors save the file."
          >
            <AdminInput
              value={cv.fileName}
              onChange={(e) => updateCv({fileName: e.target.value})}
              placeholder="Tashfin-Abrar-Rafi-CV.pdf"
            />
          </AdminField>
          <AdminField
            label="CV File URL (or Upload Below)"
            hint="Leave empty to use the built-in default CV."
          >
            <AdminInput
              value={cv.url}
              onChange={(e) => updateCv({url: e.target.value})}
              placeholder="/api/uploads/... or https://..."
            />
          </AdminField>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <FileUploadButton
            token={token}
            accept=".pdf,.doc,.docx,.txt"
            label="Upload New CV (PDF / DOC / TXT)"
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
              onToast('CV uploaded and synced across Home & About Me.');
            }}
            onError={(msg) => onToast(msg, 'error')}
          />

          {cv.url && (
            <>
              <a
                href={cv.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/10 hover:text-white"
              >
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Preview Current CV</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={() => updateCv({url: '', fileName: 'Tashfin-Abrar-Rafi-CV.txt'})}
                className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.02] px-3.5 py-2 text-xs font-medium text-zinc-400 transition-colors hover:bg-white/10 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Revert to Default</span>
              </button>
            </>
          )}
        </div>
      </AdminCard>

      {/* Software / Apps Strip */}
      <AdminCard
        title="Home Software / Apps Strip"
        subtitle="Add, edit, reorder, or remove the software icons scrolling across the Home page."
        action={
          <>
            <button
              type="button"
              onClick={addTool}
              className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-white/10"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add Software</span>
            </button>
            <SaveChangesButton saving={saving} onClick={() => void onSave()} />
          </>
        }
      >
        <div className="space-y-3">
          {tools.map((tool, idx) => (
            <div
              key={tool.id}
              className="rounded-xl border border-white/10 bg-white/[0.02] p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#141122]">
                    {renderHomeToolIcon(tool)}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">
                      {tool.title || 'Untitled App'}
                    </p>
                    <p className="text-xs text-zinc-400">Position #{idx + 1}</p>
                  </div>
                </div>
                <OrderControls
                  index={idx}
                  length={tools.length}
                  onMove={(delta) =>
                    onChange({
                      ...draft,
                      home: {
                        ...draft.home,
                        tools: moveArrayItem(tools, idx, delta),
                      },
                    })
                  }
                  onDelete={() =>
                    onChange({
                      ...draft,
                      home: {
                        ...draft.home,
                        tools: tools.filter((_, i) => i !== idx),
                      },
                    })
                  }
                />
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <AdminField label="Display Name">
                  <AdminInput
                    value={tool.title}
                    onChange={(e) => updateTool(idx, {title: e.target.value})}
                  />
                </AdminField>
                <AdminField label="Icon Style">
                  <AdminSelect
                    value={tool.iconPreset}
                    onChange={(e) =>
                      updateTool(idx, {
                        iconPreset: e.target.value as HomeToolIconPreset,
                      })
                    }
                  >
                    {ICON_PRESETS.map((preset) => (
                      <option key={preset.value} value={preset.value}>
                        {preset.label}
                      </option>
                    ))}
                  </AdminSelect>
                </AdminField>
                <AdminField label="Custom Badge Text (Optional)">
                  <AdminInput
                    value={tool.customCode || ''}
                    maxLength={3}
                    onChange={(e) => updateTool(idx, {customCode: e.target.value})}
                    placeholder="e.g. Ae"
                  />
                </AdminField>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-3">
                <FileUploadButton
                  token={token}
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  label="Upload Custom Icon Image"
                  onUploaded={(res) => {
                    updateTool(idx, {customImageUrl: res.url});
                    onToast('Icon uploaded. Click Save Changes to publish.');
                  }}
                  onError={(msg) => onToast(msg, 'error')}
                />
                {tool.customImageUrl && (
                  <button
                    type="button"
                    onClick={() => updateTool(idx, {customImageUrl: ''})}
                    className="cursor-pointer text-xs text-zinc-400 hover:text-white"
                  >
                    Remove Custom Icon
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </AdminCard>

      {/* Footer Social Links */}
      <AdminCard
        title="Footer Social Links"
        subtitle="Manage Facebook, Email, LinkedIn, YouTube, and any additional social icons shown in the footer."
        action={
          <>
            <button
              type="button"
              onClick={addFooterLink}
              className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-white/10"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add Link</span>
            </button>
            <SaveChangesButton saving={saving} onClick={() => void onSave()} />
          </>
        }
      >
        <div className="space-y-3">
          {footerLinks.map((social, idx) => (
            <div
              key={social.id}
              className="rounded-xl border border-white/10 bg-white/[0.02] p-4"
            >
              <div className="mb-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 text-zinc-200">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04]">
                    <SocialIcon platform={social.platform} className="h-4 w-4" />
                  </span>
                  <span className="text-sm font-medium">
                    {social.label || social.platform}
                  </span>
                </div>
                <OrderControls
                  index={idx}
                  length={footerLinks.length}
                  onMove={(delta) =>
                    onChange({
                      ...draft,
                      footer: {
                        socialLinks: moveArrayItem(footerLinks, idx, delta),
                      },
                    })
                  }
                  onDelete={() =>
                    onChange({
                      ...draft,
                      footer: {
                        socialLinks: footerLinks.filter((_, i) => i !== idx),
                      },
                    })
                  }
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <AdminField label="Platform Icon">
                  <AdminSelect
                    value={social.platform}
                    onChange={(e) =>
                      updateFooterLink(idx, {
                        platform: e.target.value as SocialPlatformId,
                      })
                    }
                  >
                    {SOCIAL_PLATFORM_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </AdminSelect>
                </AdminField>
                <AdminField label="Accessible Label">
                  <AdminInput
                    value={social.label}
                    onChange={(e) => updateFooterLink(idx, {label: e.target.value})}
                    placeholder="e.g. Facebook"
                  />
                </AdminField>
                <AdminField label="URL / mailto:">
                  <AdminInput
                    value={social.url}
                    onChange={(e) => updateFooterLink(idx, {url: e.target.value})}
                    placeholder="https://... or mailto:..."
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
