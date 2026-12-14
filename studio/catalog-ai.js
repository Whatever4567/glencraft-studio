/* AI Highlander (from Frankie's photo): made with the TRELLIS photo-to-3D AI from his front + back T-pose pics.
   Self-contained add-on so it doesn't clash with catalog.js edits. Slots in right after the Highlander (Buff). */
(function () {
  if (!window.CATALOG) return;
  const D = 'models/ai/';
  const e = {id: 'ai_highlander', cat: 'players', icon: '🤖', name: 'AI Highlander (from photo)', file: D + 'ai-highlander-phone.glb', hd: D + 'ai-highlander-hd.glb',
    note: 'Made by AI from your T-pose pics (front + back). The flat skin is chopped into pieces by the AI, so paint it here or repaint the "Flat skin" picture and load it back.',
    extra: [
      {id: 'ai_hl_skin', name: 'Flat skin (AI original)', file: D + 'ai-highlander-skin.jpg', slot: 'auto', thumb: D + 'ai-highlander-skin-thumb.jpg'},
      {id: 'ai_hl_wire', name: 'Flat skin with layout lines', file: D + 'ai-highlander-uv-wire.jpg', slot: 'auto', thumb: D + 'ai-highlander-uv-wire-thumb.jpg'}
    ]};
  const C = window.CATALOG, i = C.findIndex(x => x.id === 'highlander');
  if (!C.some(x => x.id === e.id)) C.splice(i >= 0 ? i + 1 : 0, 0, e);
})();

