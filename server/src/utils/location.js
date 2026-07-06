export function getDistanceInMeters(lat1, lon1, lat2, lon2) {
  const R = 6371000; // radius bumi dalam meter
  const toRad = (deg) => (deg * Math.PI) / 180;

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

export function findNearestSite(userLat, userLon, sites) {
  if (!sites || sites.length === 0) return null;

  let nearest = null;
  let minDistance = Infinity;

  for (const site of sites) {
    const distance = getDistanceInMeters(
      userLat,
      userLon,
      parseFloat(site.latitude),
      parseFloat(site.longitude),
    );

    if (distance < minDistance) {
      minDistance = distance;
      nearest = site;
    }
  }

  return { site: nearest, distance: minDistance };
}
