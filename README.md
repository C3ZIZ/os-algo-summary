# CS6001 (Operating Systems) & CS6000 (Algorithms) — End-to-End Final Exam Hub

A zero-build, GitHub Pages–ready interactive study web app combining **both courses in one app** with instant switching:

- **📘 Full PDF Study Guides (`data.js`):** Complete content of all 12 Operating Systems modules (Modules 0–11 + Exam Map + Formula Cheat Sheet) and all 11 Algorithms lecture decks (+ Exam Map + Complexity Cheat Sheet).
- **🎬 9 Interactive Animated Labs & Step Tables (`labs.js`):**
  - **Algorithms (5 Labs):** Sorting Visualizer (Insertion, Selection, Merge, Quick, Heap), Graph Traversal (BFS Queue & DFS Stack + d/f), Dijkstra's Shortest Path & Kruskal's MST, Binary Max-Heap & BST, Master Theorem & Recursion Tree Calculator.
  - **Operating Systems (4 Labs):** CPU Scheduling & Animated Gantt Chart (FCFS, SJF, SRTF, Round Robin), Page Replacement & Belady's Anomaly (FIFO, LRU, OPT), Banker's Algorithm Safety Stepper, Disk Scheduling Head-Movement Visualizer (FCFS, SSTF, SCAN, C-LOOK).
- **📝 Worked Exam Solutions:** Complete step-by-step solutions for CS6001 (Q1–Q16) and CS6000 (Q1–Q19).
- **✅ Interactive MCQ Quiz Bank:** 147 verified MCQs (70 OS + 77 Algorithms) with Practice Mode, Exam Mode, Focus View, search, bookmarking, and dark mode.
- **📄 Printable PDFs:** `CS6001_Operating_Systems_Final_Exam_Summary_and_MCQs.pdf` and `CS6000_Algorithms_Final_Exam_Summary_and_MCQs.pdf`.

## Deploy to GitHub Pages (3 Steps)

1. Push the root web files to a GitHub repository:
   ```bash
   git init
   git add index.html data.js labs.js .nojekyll README.md CS6001_Operating_Systems_Final_Exam_Summary_and_MCQs.pdf CS6000_Algorithms_Final_Exam_Summary_and_MCQs.pdf
   git commit -m "Add CS6001 & CS6000 end-to-end study hub"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<repo-name>.git
   git push -u origin main
   ```
2. Open **Settings → Pages** in your GitHub repository.
3. Under **Build and deployment**, select **Deploy from a branch**, choose **`main`** and **`/ (root)`**, and click **Save**.
