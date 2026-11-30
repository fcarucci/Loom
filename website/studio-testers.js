const status = document.querySelector('#build-status');

function downloadCard(container, asset, tag) {
  if (!asset || !/^[a-zA-Z0-9.-]+$/.test(asset.name) || !/^[a-f0-9]{64}$/.test(asset.sha256)) {
    throw new Error('Invalid download metadata');
  }
  const link = document.createElement('a');
  link.className = 'button button-primary';
  link.href = 'https://github.com/fcarucci/Loom/releases/download/' + tag + '/' + asset.name;
  link.textContent = 'Download ' + (asset.name.endsWith('.dmg') ? 'DMG' : 'ZIP');
  const details = document.createElement('details');
  const summary = document.createElement('summary');
  summary.textContent = 'SHA-256 checksum';
  const checksum = document.createElement('code');
  checksum.className = 'checksum';
  checksum.textContent = asset.sha256;
  details.append(summary, checksum);
  container.append(link, details);
}

try {
  const response = await fetch('studio-testers.json', {cache: 'no-cache'});
  if (!response.ok) throw new Error('Build manifest unavailable');
  const build = await response.json();
  if (build.schema !== 1 || !/^studio-tester-b\d+-[a-f0-9]{8}$/.test(build.tag)
      || !Number.isFinite(Date.parse(build.expires_at))) {
    throw new Error('Invalid build manifest');
  }
  if (Date.parse(build.expires_at) <= Date.now()) {
    status.textContent = 'This tester build has expired. Ask the person who invited you for the next build.';
  } else {
    for (const container of document.querySelectorAll('[data-platform]')) {
      downloadCard(container, build.platforms[container.dataset.platform], build.tag);
    }
    const expiry = new Date(build.expires_at).toLocaleDateString(undefined, {dateStyle: 'long'});
    status.textContent = 'Build ' + build.id + ' · Downloads available until ' + expiry + '.';
  }
} catch {
  status.textContent = 'Build downloads are unavailable. Try reloading this page.';
  for (const container of document.querySelectorAll('[data-platform]')) container.replaceChildren();
}
