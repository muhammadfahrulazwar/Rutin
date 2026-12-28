import { beforeEach, describe, expect, it } from 'vitest';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../../src/App';
import { db } from '../../src/db/database';

describe('rutin. full user journey integration (IndexedDB)', () => {
  beforeEach(async () => {
    await db.habits.clear();
    await db.logs.clear();
    await db.settings.clear();
  });

  it('completes onboarding, toggles habit, navigates tabs, and saves guilt-free rest', async () => {
    const user = userEvent.setup();
    render(<App />);

    // 1. Onboarding screen
    expect(await screen.findByText(/Bangun ritme/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Mulai/i }));

    // 2. Hari Ini dashboard with Momentum Path & starter habits
    expect(await screen.findByRole('heading', { name: 'Hari Ini' })).toBeInTheDocument();
    expect(screen.getByText('Momentum Path')).toBeInTheDocument();
    expect(await screen.findByText('Minum Air 2L')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Mulai sesi fokus Baca/i }));
    expect(await screen.findByText('Sesi Fokus')).toBeInTheDocument();
    act(() => {
      expect(window.dispatchEvent(new Event('rutin-back', { cancelable: true }))).toBe(false);
    });
    expect(await screen.findByText('Momentum Path')).toBeInTheDocument();
    expect(window.dispatchEvent(new Event('rutin-back', { cancelable: true }))).toBe(true);

    // 3. 1-tap check-in
    const checkBtn = screen.getByRole('button', { name: /Tandai selesai Minum Air 2L/i });
    await user.click(checkBtn);
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Batalkan selesai Minum Air 2L/i })).toBeInTheDocument();
    });

    // 4. Open Detail Kebiasaan & save Rest Reflection
    await user.click(screen.getByText('Baca 15 Menit'));
    expect(await screen.findByText('Perjalanan 60 Repetisi')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^Istirahat$/i }));
    expect(await screen.findByText(/Tidak apa-apa, skormu tetap aman/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Lelah/i }));
    await user.click(screen.getByRole('button', { name: /Simpan & Istirahat/i }));

    // Return to Hari Ini and verify Timeline, Statistik, Profil tabs
    await user.click(screen.getByRole('button', { name: 'Kembali' }));
    await user.click(screen.getByRole('button', { name: 'Timeline' }));
    expect(await screen.findByRole('heading', { name: 'Timeline' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Statistik' }));
    expect(await screen.findByRole('heading', { name: 'Statistik' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Profil' }));
    expect(await screen.findByRole('heading', { name: 'Profil & Widget' })).toBeInTheDocument();
    expect(screen.queryByText(/Backup|Ekspor Data|Health Connect|Teman Rutin|Ubah Nama/i)).not.toBeInTheDocument();
  });
});
