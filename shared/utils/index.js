"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.distance = distance;
exports.getPlayerZone = getPlayerZone;
exports.getNearbyPlayers = getNearbyPlayers;
exports.canWalkOn = canWalkOn;
exports.getSpawnPosition = getSpawnPosition;
exports.generateId = generateId;
exports.initials = initials;
exports.formatRelativeTime = formatRelativeTime;
exports.clamp = clamp;
const constants_1 = require("../constants");
function distance(a, b) {
    return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
}
function getPlayerZone(position, zones) {
    return (zones.find((z) => position.x >= z.x &&
        position.x < z.x + z.width &&
        position.y >= z.y &&
        position.y < z.y + z.height) ?? null);
}
function getNearbyPlayers(player, others, proximityDistance) {
    return others.filter((other) => other.userId !== player.userId &&
        distance(player.position, other.position) <= proximityDistance);
}
function canWalkOn(tiles, x, y) {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    if (ix < 0 || iy < 0 || iy >= tiles.length || ix >= (tiles[0]?.length ?? 0))
        return false;
    return !constants_1.BLOCKING_TILES.has(tiles[iy][ix]);
}
function getSpawnPosition(spawnPoints, occupiedPositions, tileSize = 48) {
    const CLEARANCE = 1.5;
    for (const sp of spawnPoints) {
        const occupied = occupiedPositions.some((op) => distance(sp, op) < CLEARANCE);
        if (!occupied)
            return { ...sp };
    }
    // Fallback: return first spawn point
    return spawnPoints[0] ?? { x: 7, y: 14 };
}
function generateId() {
    return Math.random().toString(36).slice(2) + Date.now().toString(36);
}
function initials(name) {
    return name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);
}
function formatRelativeTime(date) {
    const ms = Date.now() - new Date(date).getTime();
    const secs = Math.floor(ms / 1000);
    if (secs < 60)
        return 'just now';
    const mins = Math.floor(secs / 60);
    if (mins < 60)
        return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24)
        return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    return `${days}d ago`;
}
function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
}
//# sourceMappingURL=index.js.map