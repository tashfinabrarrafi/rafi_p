'use client';

import {Plus} from 'lucide-react';
import {
  SOCIAL_PLATFORM_OPTIONS,
  SocialIcon,
} from '../../components/SocialIcons';
import type {
  CmsData,
  SocialLinkItem,
  SocialPlatformId,
} from '../../data/cmsTypes';
import {
  AdminCard,
  AdminField,
  AdminInput,
  AdminSelect,
  makeId,
  moveArrayItem,
  OrderControls,
  SaveChangesButton,
} from '../ui';

interface Props {
  draft: CmsData;
  saving: boolean;
  onChange: (next: CmsData) => void;
  onSave: (next?: CmsData) => Promise<void>;
}

export default function ContactManager({
  draft,
  saving,
  onChange,
  onSave,
}: Props) {
  const direct = draft.contact.direct;
  const socialLinks = draft.contact.socialLinks;

  const updateDirect = (patch: Partial<CmsData['contact']['direct']>) => {
    onChange({
      ...draft,
      contact: {
        ...draft.contact,
        direct: {...direct, ...patch},
      },
    });
  };

  const updateSocial = (idx: number, patch: Partial<SocialLinkItem>) => {
    onChange({
      ...draft,
      contact: {
        ...draft.contact,
        socialLinks: socialLinks.map((s, i) =>
          i === idx ? {...s, ...patch} : s,
        ),
      },
    });
  };

  return (
    <div className="space-y-6">
      <AdminCard
        title="Direct Contact Details"
        subtitle="Automatically syncs both the copy-icon values and the direct mailto:, tel:, and WhatsApp links on the Contact page."
        action={
          <SaveChangesButton saving={saving} onClick={() => void onSave()} />
        }
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <AdminField label="Email Address">
            <AdminInput
              type="email"
              value={direct.email}
              onChange={(e) => updateDirect({email: e.target.value})}
              placeholder="name@example.com"
            />
          </AdminField>
          <AdminField label="Phone Number">
            <AdminInput
              value={direct.phone}
              onChange={(e) => updateDirect({phone: e.target.value})}
              placeholder="+880 1771-699549"
            />
          </AdminField>
          <AdminField label="WhatsApp Number">
            <AdminInput
              value={direct.whatsapp}
              onChange={(e) => updateDirect({whatsapp: e.target.value})}
              placeholder="+880 1771-699549"
            />
          </AdminField>
        </div>
      </AdminCard>

      <AdminCard
        title="Contact Page Social Channels"
        subtitle="Add, edit, reorder, or remove social channel links displayed under Direct Contact Details."
        action={
          <>
            <button
              type="button"
              onClick={() =>
                onChange({
                  ...draft,
                  contact: {
                    ...draft.contact,
                    socialLinks: [
                      ...socialLinks,
                      {
                        id: makeId('contact-social'),
                        platform: 'instagram',
                        label: 'Instagram',
                        url: 'https://',
                      },
                    ],
                  },
                })
              }
              className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-white hover:bg-white/10"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add Channel</span>
            </button>
            <SaveChangesButton saving={saving} onClick={() => void onSave()} />
          </>
        }
      >
        <div className="space-y-3">
          {socialLinks.map((social, idx) => (
            <div
              key={social.id}
              className="rounded-xl border border-white/10 bg-white/[0.02] p-4"
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 text-zinc-200">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04]">
                    <SocialIcon platform={social.platform} className="h-4 w-4" />
                  </span>
                  <span className="text-sm font-medium">{social.label}</span>
                </div>
                <OrderControls
                  index={idx}
                  length={socialLinks.length}
                  onMove={(delta) =>
                    onChange({
                      ...draft,
                      contact: {
                        ...draft.contact,
                        socialLinks: moveArrayItem(socialLinks, idx, delta),
                      },
                    })
                  }
                  onDelete={() =>
                    onChange({
                      ...draft,
                      contact: {
                        ...draft.contact,
                        socialLinks: socialLinks.filter((_, i) => i !== idx),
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
                      updateSocial(idx, {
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
                <AdminField label="Button Label">
                  <AdminInput
                    value={social.label}
                    onChange={(e) =>
                      updateSocial(idx, {label: e.target.value})
                    }
                  />
                </AdminField>
                <AdminField label="Profile URL">
                  <AdminInput
                    value={social.url}
                    onChange={(e) => updateSocial(idx, {url: e.target.value})}
                    placeholder="https://..."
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
