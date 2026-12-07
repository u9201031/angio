# Flow Diverter 部署技術筆記

> 整理自 2026-11-17 討論（合併兩版重點）

---

## 1. 拉長（Elongation）與補救

### 1.1 Braid 特性
- Unsheath 時，microcatheter 一退、device 一出來，braided device（Pipeline、FRED）會沿血管軸向延伸。
- 結果：filament angle 變小、mesh 變疏。
- Unsheath 速度要慢、要順，讓 device 有時間 radial expand。

### 1.2 標準補救：Dynamic push-pull / Center and push
- **Lock the wire**：delivery wire 固定不動。
- **Push microcatheter 往前**：把已拉長的 device 壓縮回縮。
- 讓 mesh 重新蓬開、貼附血管壁，回到原本的 mesh density，filament angle 回到約 **120 度**。

### 1.3 Push 時 microcatheter 被頂退（load the system）
- Push delivery wire 時，microcatheter 會被往近端頂退。
- **解法一**：wire 和 microcatheter 同方向一起往遠端推，整組移動，device 被壓縮而非拉長。
- **解法二**：push 完後，順手把 microcatheter 往前補一點，回到原位。
- 避免 microcatheter 一直往後滑、device 越拉越長。
- 發現滑退時：**停下來，先固定 microcatheter，再重新評估。**

### 1.4 Compacting 不是固定步驟
- 大部分 case：unsheath 配一點點 delivery wire push 就夠。
- Compacting 是補救動作，只在以下情況做：
  - device 明顯拉長
  - 貼壁不良
  - mesh 太疏

---

## 2. Point of No Return（Resheathing Marker）
- Resheathing marker 就是 point of no return。
- **過了之後**：只能繼續部署，不能再 resheath、不能收回。
- **在 marker 之前**：可以來回操作，partial unsheath → push → compact → 再 unsheath。

---

## 3. Pillowing 順序與 Metal Coverage

### 3.1 Pillowing 順序
1. 先在 distal 端 unsheath，讓 petal 打開。
2. 確認位置。
3. 再 push wire 做 compaction，filament angle 回到約 120 度。
- 在 resheathing marker 之前可來回操作。

### 3.2 AJNR 研究重點
- Delivery wire 推進距離越大，aneurysm orifice 的 metal coverage 越高（**50% vs 36%**）。
- Inflow reduction 更好，血流分流效果越好。
- 但 parent vessel coverage 降低；在 perforator 附近反而是優點。

---

## 4. Unsheath vs Push 的比例

| Device | 主要動作 | Wire / Pusher 角色 |
|---|---|---|
| Pipeline 類 braided（Pipeline、FRED） | 以 unsheath（拉 microcatheter）為主 | wire 固定或微調；push 是輔助，用在 compact、改善 apposition |
| Surpass（laser-cut） | unsheath 同時給 pusher 輕微 forward pressure | 兩手一起動，比例較平均 |

---

## 5. Device 類型差異

### Braided（Pipeline、FRED）
- 容易拉長，拉長問題明顯。
- 以 unsheath 為主，wire 微調。

### Laser-cut（Surpass）
- 拉長問題較少。
- Unsheath 加 pusher forward pressure，兩者較平均。

### Surpass Evolve
- 可 resheath 到 **90% unsheathed** 為止。
- Distal tip 有 **15 mm 軟導絲**。
- Petal 保護 distal 端。

---

## 6. DAC 內部署（Intra-DAC Deployment）Bailout

### 6.1 適用情境
- **不是**單純血管彎曲的問題。
- 而是 delivery wire 遠端會失控往前衝的情況：
  - **遠端有另一個動脈瘤**。案例：ICA 大動脈瘤旁有 MCA bifurcation 瘤，標準 push-pull 時 wire tip 逼近 MCA 瘤，怕穿破。
  - **近端血管扭曲**，導管支撐力差。

### 6.2 流程
1. DAC 推到與 microcatheter 尖端對齊。
2. 慢慢回拉 microcatheter，讓 device 在 DAC 內近端釋放。
3. Device 在 DAC 內完全展開，並脫離 delivery wire。
4. 先將 delivery wire 輕輕拉回近端（如 M1）。
5. 最後撤回 DAC，device 自擴式撐開、貼壁。

### 6.3 原理
- 不是用推的，而是**靠撤回 DAC 來 unsheath**。
- DAC 扮演更大的 sheath 角色。
- 展開力量由 **DAC 管壁吸收**，而不是由 wire 尖端承受。

---

## 7. Wide Neck M1 動脈瘤的保守策略

### 7.1 風險
- Microcatheter 在瘤頸支撐點少，往前推時 tip 容易滑進 sac。
- 整組掉進瘤內很難救。

### 7.2 部署順序
1. 先讓 distal 端 radial expand 卡住，形成第一個錨點。
2. 再慢慢 unsheath。
3. Wire 頂著即可，不主動推。

### 7.3 該避免的動作
- **不要主動 push microcatheter**（tip 易滑進 sac）。
- **不要整組同方向往 distal push 做 compaction**（tip 掉進 sac 的風險仍在）。

### 7.4 Delivery wire 的處理
- 保守：維持住、防止後縮即可，甚至稍微放鬆讓它自然待著。
- 等 device 展開到一半、radial force 撐住血管後，再給一點點 forward pressure。

### 7.5 部署後改善 apposition
- 等 device **完全 released** 後再處理。
- 用 microcatheter 穿過 stent 做 post-dilation，或用 balloon。
- Microcatheter 沿已展開的 stent 走有 rail 可依，不會亂飄。

---

## 8. 核心原則（速查）
- Unsheath 要**慢、要順**，讓 device 有時間 radial expand。
- 在 wide neck 情境，**wire 是錨點（防後縮），不是推進器**。
- **看 fluoro 上 device 的形狀**決定下一步，在 unsheath 與 push 之間找平衡。
- Compacting 是補救，不是固定步驟。
- 過了 resheathing marker 就沒有回頭路。
- Wire 遠端會失控往前衝時，考慮 **Intra-DAC deployment**。
