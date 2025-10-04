export async function renderSubmissions() {
  const ownerId = window.__ENV__?.OWNER_UUID;
  const query = supabase.from('submissions').select('*').order('created_at', { ascending: false });
  const { data, error } = ownerId
    ? await query.eq('user_id', ownerId)
    : await query;

  if (error) {
    console.error('Supabase select error:', error);
    showMessage(error.message || 'Không tải được danh sách', 'error');
    return;
  }

  const container = document.getElementById('submissions-list');
  if (!container) return;

  // New render logic to match the "Massively" theme
  if (!data || data.length === 0) {
    container.innerHTML = '<p>Chưa có bài nộp nào.</p>';
    return;
  }

  container.innerHTML = (data || []).map(x => {
    const safeUrl = escapeAttr(x.url);
    const urlObj = (() => { try { return new URL(x.url) } catch { return null } })();
    const fullShort = urlObj ? `${urlObj.hostname}${urlObj.pathname !== '/' ? urlObj.pathname : ''}` : String(x.url);
    const shortUrl = escapeHtml(truncate(fullShort, 40));
    
    // Create a date string from timestamp
    const submissionDate = new Date(x.created_at).toLocaleDateString('vi-VN', {
      year: 'numeric', month: 'long', day: 'numeric'
    });

    return (
      `<article>
        <header>
          <span class="date">${submissionDate}</span>
          <h2><a href="${safeUrl}" target="_blank" rel="noopener noreferrer">${escapeHtml(x.title)}</a></h2>
        </header>
        <p>${escapeHtml(x.description)}</p>
        <ul class="actions special">
          <li><a href="${safeUrl}" target="_blank" rel="noopener noreferrer" class="button">Xem chi tiết</a></li>
        </ul>
      </article>`
    );
  }).join('');
}