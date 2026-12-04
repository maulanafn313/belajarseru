import React, { useMemo, useState } from 'react';
import {
  Ban,
  Bell,
  Check,
  CheckCircle2,
  Copy,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  decodeInviteCode,
  encodeApprovalReplyCode,
  encodeInviteCode,
} from '../data/friendsSocial';
import { MinimalChildProfile, SaveData } from '../types/game';
import { playSfx } from '../utils/speech';
import { ChibiAvatar } from './ChibiAvatar';

interface Props {
  save: SaveData;
  onAddFriendInvite: (inviteCodeId: string, profile: MinimalChildProfile) => void;
  onApproveFriendMySide: (friendId: string) => void;
  onApproveFriendOtherSide: (friendId: string) => void;
  onUnblockFriend: (friendId: string) => void;
  onRemoveFriend: (friendId: string) => void;
  onMarkNotificationsRead: () => void;
}

export const ParentFriendsTab: React.FC<Props> = ({
  save,
  onAddFriendInvite,
  onApproveFriendMySide,
  onApproveFriendOtherSide,
  onUnblockFriend,
  onRemoveFriend,
  onMarkNotificationsRead,
}) => {
  const [codeInput, setCodeInput] = useState('');
  const [codeError, setCodeError] = useState('');
  const [copiedMyCode, setCopiedMyCode] = useState(false);
  const [copiedReplyId, setCopiedReplyId] = useState<string | null>(null);

  const myInviteCode = useMemo(
    () => encodeInviteCode(save.social.myInviteId, save.character),
    [save.social.myInviteId, save.character]
  );

  const unreadCount = save.social.parentNotifications.filter((n) => !n.read).length;

  const copyText = async (text: string, onDone: () => void) => {
    try {
      await navigator.clipboard.writeText(text);
      onDone();
    } catch {
      onDone();
    }
  };

  const handleSubmitInviteCode = (e: React.FormEvent) => {
    e.preventDefault();
    setCodeError('');
    const decoded = decodeInviteCode(codeInput);
    if (!decoded) {
      setCodeError('Kode undangan tidak valid. Pastikan diawali "SERU-" dari Orang Tua teman.');
      return;
    }
    if (decoded.inviteCodeId === save.social.myInviteId) {
      setCodeError('Itu adalah Kode Undangan Desa milik Anda sendiri.');
      return;
    }
    if (save.social.friends.some((f) => f.inviteCodeId === decoded.inviteCodeId)) {
      setCodeError(`${decoded.profile.nickname} sudah ada di daftar pertemanan.`);
      return;
    }

    playSfx('success', save.parent.sfxEnabled);
    onAddFriendInvite(decoded.inviteCodeId, decoded.profile);
    setCodeInput('');
  };

  return (
    <div className="mt-5 space-y-5">
      {/* 1. Notifikasi Keamanan & Pertemanan Orang Tua */}
      <section className="rounded-3xl border-[2.5px] border-[#4A2C1D] bg-[#FFF9EE] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-display text-xl text-[#4A2C1D]">
            <Bell className="w-5 h-5 text-[#F97316]" />
            <span>Notifikasi Orang Tua ({unreadCount} baru)</span>
          </div>
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={() => {
                playSfx('tap', save.parent.sfxEnabled);
                onMarkNotificationsRead();
              }}
              className="storybook-btn min-h-[40px] px-3 rounded-xl bg-white text-xs font-extrabold text-[#4A2C1D]"
            >
              Tandai Semua Dibaca
            </button>
          )}
        </div>

        {save.social.parentNotifications.length === 0 ? (
          <p className="mt-2 text-sm font-bold text-[#704934]">
            Belum ada notifikasi pertemanan, blokir, atau laporan keamanan.
          </p>
        ) : (
          <div className="mt-3 space-y-2 max-h-48 overflow-y-auto pr-1">
            {save.social.parentNotifications.slice(0, 10).map((notif) => (
              <div
                key={notif.id}
                className={`rounded-2xl border-2 p-3 text-sm ${
                  notif.type === 'friend_reported' || notif.type === 'friend_blocked'
                    ? 'border-[#DC2626] bg-[#FEF2F2]'
                    : notif.read
                      ? 'border-[#4A2C1D]/20 bg-white'
                      : 'border-[#F59E0B] bg-[#FEF9C3]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-extrabold text-[#4A2C1D]">{notif.title}</span>
                  {!notif.read && (
                    <span className="px-2 py-0.5 rounded-lg bg-[#F97316] text-white text-[10px] font-extrabold">
                      BARU
                    </span>
                  )}
                </div>
                <p className="text-xs font-bold text-[#5C3A21] mt-0.5">{notif.detail}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 2. Kode Undangan Desa Kita (Data Anak Minimal: Nama Panggilan & Karakter Saja) */}
      <section className="rounded-3xl border-2 border-[#4A2C1D] bg-[#ECFDF5] p-4 space-y-3">
        <div className="flex items-center gap-2 font-display text-xl text-[#065F46]">
          <ShieldCheck className="w-5 h-5" />
          <span>Kode Undangan Desa Kita</span>
        </div>
        <p className="text-xs sm:text-sm font-bold text-[#047857]">
          Bagikan kode ini hanya kepada orang tua teman yang dikenal di dunia nyata. Kode hanya
          berisi <strong>nama panggilan ({save.character.nickname}) dan tampilan karakter</strong>{' '}
          (tanpa nama asli, foto, lokasi, atau pencarian pemain).
        </p>

        <div className="rounded-2xl border-2 border-[#4A2C1D] bg-white p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <code className="text-xs font-extrabold text-[#4A2C1D] break-all select-all">
            {myInviteCode}
          </code>
          <button
            type="button"
            onClick={() => {
              playSfx('success', save.parent.sfxEnabled);
              copyText(myInviteCode, () => {
                setCopiedMyCode(true);
                setTimeout(() => setCopiedMyCode(false), 2200);
              });
            }}
            className="storybook-btn min-h-[46px] px-4 rounded-xl bg-[#22C55E] text-white font-extrabold text-sm flex items-center justify-center gap-1.5 shrink-0"
          >
            {copiedMyCode ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copiedMyCode ? 'Tersalin!' : 'Salin Kode'}</span>
          </button>
        </div>
      </section>

      {/* 3. Masukkan Kode Undangan Teman (Tanpa Pencarian Pemain) */}
      <section className="rounded-3xl border-2 border-[#4A2C1D] bg-[#FEF9C3] p-4">
        <h3 className="font-display text-xl text-[#4A2C1D] flex items-center gap-2">
          <UserPlus className="w-5 h-5 text-[#D97706]" />
          <span>Tambah Teman Lewat Kode Undangan</span>
        </h3>
        <p className="text-xs sm:text-sm font-bold text-[#5C3A21] mt-1">
          Tempel kode undangan dari orang tua teman. Pertemanan baru aktif di Taman Desa setelah{' '}
          <strong>kedua orang tua menyetujui</strong>.
        </p>

        <form onSubmit={handleSubmitInviteCode} className="mt-3 flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={codeInput}
            onChange={(e) => {
              setCodeInput(e.target.value);
              setCodeError('');
            }}
            placeholder="Tempel kode SERU-... dari Orang Tua teman"
            className="flex-1 rounded-xl border-2 border-[#4A2C1D] bg-white px-3.5 py-2.5 text-sm font-bold text-[#4A2C1D]"
          />
          <button
            type="submit"
            disabled={!codeInput.trim()}
            className="storybook-btn min-h-[48px] px-4 rounded-xl bg-[#F97316] disabled:opacity-50 text-white font-extrabold text-sm shrink-0"
          >
            Ajukan Pertemanan
          </button>
        </form>
        {codeError && <p className="mt-2 text-xs font-extrabold text-[#DC2626]">{codeError}</p>}
      </section>

      {/* 4. Daftar Teman & Persetujuan Kedua Orang Tua */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display text-xl text-[#4A2C1D] flex items-center gap-2">
            <Users className="w-5 h-5 text-[#2563EB]" />
            <span>Daftar Pertemanan ({save.social.friends.length})</span>
          </h3>
          <span className="text-xs font-extrabold text-[#0F766E]">
            Aktif di Taman: {save.social.friends.filter((f) => f.status === 'aktif').length}/4
          </span>
        </div>

        {save.social.friends.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-[#4A2C1D]/25 bg-[#FFF9EE] p-5 text-center text-sm font-bold text-[#704934]">
            Belum ada teman ditambahkan. Tukar kode undangan dengan orang tua teman sekolah atau
            sepupu untuk mulai berkunjung secara aman di Taman Desa!
          </div>
        ) : (
          <div className="space-y-2.5">
            {save.social.friends.map((f) => {
              const replyCode = encodeApprovalReplyCode(save.social.myInviteId, f.inviteCodeId);
              return (
                <div
                  key={f.id}
                  className={`rounded-2xl border-2 p-3.5 space-y-2.5 ${
                    f.status === 'aktif'
                      ? 'border-[#4A2C1D] bg-[#ECFDF5]'
                      : f.status === 'diblokir'
                        ? 'border-[#DC2626] bg-[#FEF2F2]'
                        : 'border-[#4A2C1D] bg-[#FFF9EE]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-14 h-14 rounded-2xl bg-white border-2 border-[#4A2C1D] flex items-center justify-center shrink-0">
                        <ChibiAvatar config={f.profile} expression="happy" size={50} />
                      </div>
                      <div className="min-w-0">
                        <div className="font-display text-xl text-[#4A2C1D] truncate">
                          {f.profile.nickname}
                        </div>
                        <div className="flex flex-wrap gap-1.5 mt-0.5 text-[11px] font-extrabold">
                          <span
                            className={`px-2 py-0.5 rounded-lg border ${
                              f.myParentApproved
                                ? 'bg-[#DCFCE7] text-[#15803D] border-[#16A34A]'
                                : 'bg-[#FEF3C7] text-[#B45309] border-[#D97706]'
                            }`}
                          >
                            {f.myParentApproved ? '✓ Anda Setuju' : 'Menunggu Persetujuan Anda'}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-lg border ${
                              f.friendParentApproved
                                ? 'bg-[#DCFCE7] text-[#15803D] border-[#16A34A]'
                                : 'bg-[#DBEAFE] text-[#1D4ED8] border-[#2563EB]'
                            }`}
                          >
                            {f.friendParentApproved
                              ? '✓ Orang Tua Teman Setuju'
                              : 'Menunggu Orang Tua Teman'}
                          </span>
                          {f.status === 'diblokir' && (
                            <span className="px-2 py-0.5 rounded-lg bg-[#DC2626] text-white">
                              Diblokir
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        playSfx('tap', save.parent.sfxEnabled);
                        onRemoveFriend(f.id);
                      }}
                      aria-label={`Hapus ${f.profile.nickname}`}
                      className="storybook-btn min-h-[44px] min-w-[44px] rounded-xl bg-white text-[#B91C1C] flex items-center justify-center shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {f.reportedReason && (
                    <div className="rounded-xl bg-[#FEE2E2] px-3 py-1.5 text-xs font-extrabold text-[#991B1B]">
                      Laporan keamanan: {f.reportedReason}
                    </div>
                  )}

                  {/* Aksi Persetujuan Dua Orang Tua / Buka Blokir */}
                  <div className="flex flex-wrap gap-2">
                    {f.status === 'diblokir' ? (
                      <button
                        type="button"
                        onClick={() => {
                          playSfx('tap', save.parent.sfxEnabled);
                          onUnblockFriend(f.id);
                        }}
                        className="storybook-btn min-h-[44px] px-3.5 rounded-xl bg-white text-[#4A2C1D] text-xs font-extrabold flex items-center gap-1.5"
                      >
                        <Ban className="w-4 h-4 text-[#D97706]" />
                        <span>Buka Blokir</span>
                      </button>
                    ) : (
                      <>
                        {!f.myParentApproved && (
                          <button
                            type="button"
                            onClick={() => {
                              playSfx('success', save.parent.sfxEnabled);
                              onApproveFriendMySide(f.id);
                            }}
                            className="storybook-btn min-h-[44px] px-3.5 rounded-xl bg-[#22C55E] text-white text-xs sm:text-sm font-extrabold flex items-center gap-1.5"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Setujui (Orang Tua Saya)</span>
                          </button>
                        )}

                        {f.myParentApproved && !f.friendParentApproved && (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                copyText(replyCode, () => {
                                  setCopiedReplyId(f.id);
                                  setTimeout(() => setCopiedReplyId(null), 2000);
                                })
                              }
                              className="storybook-btn min-h-[44px] px-3 rounded-xl bg-white text-[#4A2C1D] text-xs font-extrabold flex items-center gap-1.5"
                            >
                              <Copy className="w-4 h-4" />
                              <span>
                                {copiedReplyId === f.id
                                  ? 'Kode Balik Tersalin!'
                                  : 'Salin Kode Persetujuan'}
                              </span>
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                playSfx('success', save.parent.sfxEnabled);
                                onApproveFriendOtherSide(f.id);
                              }}
                              className="storybook-btn min-h-[44px] px-3.5 rounded-xl bg-[#2563EB] text-white text-xs sm:text-sm font-extrabold flex items-center gap-1.5"
                            >
                              <Check className="w-4 h-4" />
                              <span>Konfirmasi Orang Tua Teman Sudah Setuju</span>
                            </button>
                          </>
                        )}

                        {f.status === 'aktif' && (
                          <span className="text-xs font-extrabold text-[#047857] py-1">
                            ✓ Aktif! {f.profile.nickname} kini muncul di Taman Desa Ceria (sapaan preset & stiker).
                          </span>
                        )}
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <p className="text-xs font-bold text-[#704934] bg-[#FFF9EE] rounded-2xl border border-[#4A2C1D]/20 p-3">
        Catatan: Mode pertemanan aman ini berjalan secara lokal di perangkat (tanpa database cloud
        untuk sementara), dan sudah siap disambungkan ke sinkronisasi cloud kapan pun dibutuhkan.
      </p>
    </div>
  );
};
