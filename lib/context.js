// Keep the full tree in the UI. The model needs names and hierarchy, not
// repeated GitHub URLs, IDs and paths. Visit the root first on large projects.
export function compactTree(treeStr) {
  const limit = 3000;
  if (!treeStr) return "";
  let roots;
  try {
    roots = JSON.parse(treeStr);
  } catch {
    return treeStr.slice(0, limit);
  }
  if (!Array.isArray(roots)) return treeStr.slice(0, limit);

  const pending = [{ path: ".", nodes: roots }];
  let result = "";
  for (const { path, nodes } of pending) {
    result += path + ":";
    for (const node of nodes) {
      const folder = node.type === "folder";
      result += " " + node.name + (folder ? "/" : "");
      if (result.length >= limit) return result.slice(0, limit) + " …";
      if (folder && node.children?.length) {
        pending.push({ path: node.path || node.name, nodes: node.children });
      }
    }
    result += "\n";
  }
  return result;
}

// Bound follow-up requests while preserving the most recent conversation.
export function recentMessages(messages) {
  let remaining = 6500;
  const history = [];
  for (let i = messages.length - 1; i >= 0 && remaining > 0 && history.length < 16; i--) {
    const { role, content } = messages[i];
    if (history.length && content.length > remaining) break;
    history.unshift({ role, content: content.slice(0, remaining) });
    remaining -= content.length;
  }
  if (history[0]?.role === "assistant") history.shift();
  return history;
}
