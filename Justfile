# Task runner for the blog. Everything is pnpm; these recipes are conveniences.
# Working directory for every recipe is `web/`.

web_dir := "web"

# Default recipe: list available commands
default:
    @just --list

# Install dependencies
install:
    cd {{ web_dir }} && pnpm install

# Start the dev server with hot reload (content edits reload automatically)
dev *args:
    cd {{ web_dir }} && pnpm dev {{ args }}

content_dir := "content"

# Scaffold a new post in the content library: just new "Post title" [tag1,tag2]
new title tags="":
    #!/usr/bin/env bash
    set -euo pipefail
    slug=$(printf '%s' "{{ title }}" | tr '[:upper:]' '[:lower:]' \
      | sed -e 's/[^a-z0-9]\+/-/g' -e 's/^-//' -e 's/-$//')
    file="{{ content_dir }}/$(date +%Y-%m-%d)-${slug}.md"
    if [ -e "$file" ]; then
      echo "already exists: $file" >&2
      exit 1
    fi
    mkdir -p "$(dirname "$file")"
    {
      echo '---'
      echo "title: {{ title }}"
      echo "date: $(date +%Y-%m-%d)"
      echo 'description: ""'
      if [ -n "{{ tags }}" ]; then echo "tags: [{{ tags }}]"; else echo 'tags: []'; fi
      echo 'draft: true'
      echo '---'
      echo
      echo 'Write the post here.'
    } > "$file"
    echo "created $file"
    echo "drafts are visible in 'just dev' and excluded from 'just build'"

# Build the static site into web/build
build *args:
    cd {{ web_dir }} && pnpm build {{ args }}
    @echo "static site ready in {{ web_dir }}/build"
    @echo "view it with: just preview   (don't open index.html from disk — it needs a server)"

# Serve the built site locally to check it before deploying
preview *args:
    cd {{ web_dir }} && pnpm preview {{ args }}

# Type-check the Svelte and TypeScript sources
check *args:
    cd {{ web_dir }} && pnpm run check {{ args }}

# Remove build output and caches
clean:
    rm -rf {{ web_dir }}/build {{ web_dir }}/.svelte-kit

# Show repository status and diff stats
stat *args:
    git status -sb {{ args }}
    @echo ""
    git --no-pager diff --stat {{ args }}

# Stage everything and create a timestamped savepoint commit
commit message="savepoint":
    git add .
    git commit -m "chore: {{ message }} $(date '+%Y-%m-%d %H:%M:%S')"

