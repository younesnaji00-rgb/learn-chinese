import sys, os, re, glob, collections
notes, out = sys.argv[1], sys.argv[2]
FILES = {
 "components": ("components.md", "Components", ["components"]),
 "forms": ("forms.md", "Forms and inputs", ["forms"]),
 "feedback": ("feedback-states.md", "Feedback, loading, errors, success, undo", ["feedback-states"]),
 "visual": ("layout-type-color.md", "Layout, spacing, typography, color", ["layout-spacing", "typography", "color"]),
 "motion": ("motion.md", "Motion and micro-interactions", ["motion"]),
 "nav": ("navigation.md", "Navigation, search, shortcuts", ["navigation"]),
 "mobile": ("mobile-touch.md", "Mobile and touch", ["mobile-touch"]),
 "data": ("dashboards-data.md", "Dashboards, tables, charts, numbers", ["dashboards-dataviz"]),
 "a11y": ("accessibility-copy.md", "Accessibility and UX copy", ["accessibility", "ux-copy"]),
 "ai": ("ai-look.md", "Avoiding the generic AI look", ["ai-look"]),
 "other": ("css-systems-psychology.md", "Modern CSS, design systems, psychology, ethics", ["other"]),
}
topic_to = {t: k for k, (_, _, ts) in FILES.items() for t in ts}
groups = collections.defaultdict(list); off = 0; total = 0
for f in sorted(glob.glob(os.path.join(notes, "batch_*.notes.md"))):
    for sec in re.split(r"(?m)^(?=### )", open(f, encoding="utf-8").read()):
        if not sec.startswith("### "): continue
        total += 1
        m = re.search(r"(?m)^Topic:\s*(\S+)", sec); t = (m.group(1) if m else "other").strip()
        if t == "OFF-TOPIC": off += 1; continue
        sec = re.sub(r"(?m)^Topic:.*\n", "", sec).rstrip()
        sec = re.sub(r"(?m)^(Anti-patterns|Code/values):\s*none\.?\s*$\n?", "", sec)
        sec = re.sub(r"(?m)^Code/values:\s*none exact.*$", lambda m: m.group(0).replace("none exact ", ""), sec)
        groups[topic_to.get(t, "other")].append(sec.rstrip())
for k, (fn, title, _) in FILES.items():
    secs = groups.get(k, [])
    head = (f"# {title}\n\nDetailed rules, one section per source post (newest first). "
            f"Source: instagram.com/designmotionhq, paraphrased. Where two posts disagree, prefer the newer one; "
            f"SKILL.md lists the known conflicts.\n\n")
    open(os.path.join(out, fn), "w", encoding="utf-8").write(head + "\n\n".join(secs) + "\n")
    print(f"{fn}: {len(secs)} posts")
print("total", total, "off-topic", off)
