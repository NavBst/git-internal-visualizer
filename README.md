# Git Internals Visualizer

An interactive web application designed to help developers and students understand how Git works under the hood. This tool provides a real-time visualization of Git's internal data structures—blobs, trees, and commits—as a Directed Acyclic Graph (DAG).

Watch the object graph build and change as you perform common Git operations like committing, branching, and merging.

  
*(Image placeholder: A screenshot of the visualizer interface would go here.)*

---

## ✨ Features

- **Interactive DAG:** The core of the application is a dynamic graph built with React Flow that visualizes the relationships between Git objects.
- **Commit Simulation:** Create new commits by providing file content and a message. See the corresponding blob, tree, and commit nodes appear and connect in real-time.
- **Branching:** Create new branches from any existing commit. The visualizer clearly shows branches as named pointers to specific commits.
- **Checkout (Switching Branches):** Seamlessly switch between branches. The `HEAD` pointer will update to show which branch is currently active.
- **Branch Merging:** Merge one branch into another. This creates a special **merge commit** with two parents, accurately demonstrating how Git combines histories.
- **Clear Object Representation:** Custom, color-coded nodes for each type of Git object (Commit, Tree, Blob) and reference (Branch, HEAD) make the graph easy to read.
- **Reset Functionality:** Easily clear the entire repository and start from scratch with a single click.

---

## 🚀 How to Use

The control panel on the left allows you to interact with the Git repository simulation.

### 1. Actions

- **Merge Branches:**
  1.  Use the "Current Branch" dropdown to check out the branch you want to merge **into**.
  2.  Select the branch you want to merge **from** in the "Merge branch" dropdown.
  3.  Click **Merge**. A new purple merge commit will be created.
- **Reset Repository:**
  - Click this button to wipe the entire graph and all history, returning to a clean initial state.

### 2. Branches

- **Switching Branches (Checkout):**
  - Select a branch from the **Current Branch (HEAD)** dropdown. The `HEAD` tag will move to point to your selected branch.
- **Creating a New Branch:**
  1.  First, check out the branch/commit you want your new branch to start from.
  2.  Enter a name in the **New branch name** input field.
  3.  Click **Create Branch**. A new branch tag will appear, pointing to the same commit as `HEAD`.

### 3. Committing

1.  **Modify File Content:** Change the text in the `file.txt` content area. This will result in a new Blob object on the next commit.
2.  **Write a Message:** Enter a descriptive message for your commit.
3.  **Commit:** Click the **Commit to [current branch]** button. You will see a new set of nodes (Commit, Tree, Blob) appear on the graph.

---

## 🛠️ Technology Stack

- **Frontend Framework:** [React](https://react.dev/) (with TypeScript)
- **Graph Visualization:** [React Flow](https://reactflow.dev/)
- **Styling:** [Tailwind CSS](https://tailwindcss.com/)
- **SHA-1 Hashing:** [crypto-js](https://github.com/brix/crypto-js) (to simulate Git's hashing)
- **Environment:** Browser-native ES Modules with an `importmap`. No build step required.

---

