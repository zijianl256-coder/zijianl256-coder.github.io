export function markBibliography(tokens, parser, env) {
  const heading = tokens.findIndex(token => token.attrGet('id') === 'section-参考文献');
  const list = tokens[heading + 3];
  if (heading < 0 || list?.type !== 'ordered_list_open') return 0;
  const entries = [];
  for (let i = heading + 4; i < tokens.length; i++) {
    const token = tokens[i];
    if (token.type === 'ordered_list_close' && token.level === list.level) break;
    if (token.type !== 'list_item_open' || token.level !== list.level + 1) continue;
    const inline = tokens[i + 2];
    const marker = /^<a id="(section-文献-([1-9][0-9]*))"><\/a>\s*/.exec(inline?.content ?? '');
    if (!marker || Number(marker[2]) !== entries.length + 1) {
      throw new Error('The bibliography entry needs its matching numeric anchor');
    }
    entries.push({ item: token, inline, id: marker[1], prefix: marker[0] });
  }
  list.attrSet('class', 'note-bibliography');
  for (const { item, inline, id, prefix } of entries) {
    item.attrSet('id', id);
    inline.content = inline.content.slice(prefix.length);
    inline.children = [];
    parser.inline.parse(inline.content, parser, env, inline.children);
  }
  return entries.length;
}
