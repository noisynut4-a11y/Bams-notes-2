// BAMS Notes (web app). Notes are served from this site's own files/ folder.
// Online first: a note is fetched when opened and kept for offline use once downloaded.
window.pdfUrl=function(u){return 'content/'+encodeURIComponent(u);};
// Base for manifest.json and files/ (relative to this site, works under any sub-path).
window.UPDATE_BASE='./';
window.UPDATE_MANIFEST='';
window.UPDATE_INDEX='';
window.UPDATE_TREE='';
window.APP_VER='20.0-web';
window.OFFLINE_ONLY=false;
window.QUIET_BADGES=true;
