// 同一组能力曲线。每个点是当期官方发布中给出的最新读数。
// 4 月取 V4-Pro Preview；之后取当期最新模型。具体的版本差异写在 note 里。
window.DS2026_DATA = {
  tracks: [
    {
      id: "deepswe",
      tab: "修真实 Bug",
      bench: "DeepSWE",
      type: "编程 Agent · 任务解决率（%）",
      blurb: "在真实代码仓库里完成软件工程任务。",
      color: "#b53d13",
      note: "4 月至 8 月的表格写作 DeepSWE，9 月至 10 月写作 DeepSWE v1.1；基准版本有变化，跨点比较请留一点余地。",
      points: [
        { date: "04.24", model: "V4-Pro Preview", value: 12.8 },
        { date: "07.31", model: "V4-Flash-0731", value: 54.4 },
        { date: "08.13", model: "V4-Pro-0813", value: 62.7 },
        { date: "09.10", model: "V4.1-Flash", value: 74.2 },
        { date: "10.17", model: "V4.1-Flash-1017", value: 77.0 }
      ]
    },
    {
      id: "tb21",
      tab: "终端任务",
      bench: "Terminal-Bench 2.1",
      type: "终端 Agent · 通过率（%）",
      blurb: "在命令行终端里完成真实的软件工程任务。",
      color: "#3454e8",
      note: "四个点都来自 Terminal-Bench 2.1，是这张图里版本最稳定的一条对照。",
      points: [
        { date: "04.24", model: "V4-Pro Preview", value: 72.1 },
        { date: "07.31", model: "V4-Flash-0731", value: 82.7 },
        { date: "08.13", model: "V4-Pro-0813", value: 87.9 },
        { date: "09.10", model: "V4.1-Flash", value: 90.6 }
      ]
    },
    {
      id: "automation",
      tab: "自动化任务",
      bench: "Automation-Bench",
      type: "工作流 Agent · 通过率（%）",
      blurb: "把一段现实工作流交给 Agent，从第一步做到最后一步。",
      color: "#7543c7",
      note: "9 月表里写作 Automation-Bench，10 月表里写作 Automation-Bench v1.0.6；测试版本有变化。",
      points: [
        { date: "04.24", model: "V4-Pro Preview", value: 12.8 },
        { date: "07.31", model: "V4-Flash-0731", value: 25.1 },
        { date: "08.13", model: "V4-Pro-0813", value: 31.8 },
        { date: "09.10", model: "V4.1-Flash", value: 54.8 },
        { date: "10.17", model: "V4.1-Flash-1017", value: 60.5 }
      ]
    },
    {
      id: "ale",
      tab: "长程任务",
      bench: "Agents' Last Exam",
      type: "长程 Agent · 通过率（%）",
      blurb: "面向端到端、长程任务的 Agent 综合测试。",
      color: "#0f6e58",
      note: "四次发布使用同一名称的基准；测试框架与思考档位以当期官方口径为准。",
      points: [
        { date: "04.24", model: "V4-Pro Preview", value: 16.5 },
        { date: "07.31", model: "V4-Flash-0731", value: 25.2 },
        { date: "08.13", model: "V4-Pro-0813", value: 25.7 },
        { date: "09.10", model: "V4.1-Flash", value: 31.8 },
        { date: "10.17", model: "V4.1-Flash-1017", value: 35.4 }
      ]
    },
    {
      id: "hle",
      tab: "硬知识",
      bench: "HLE",
      type: "跨学科难题 · 不使用工具 · 通过率（%）",
      blurb: "Humanity's Last Exam：这里取不使用工具那一档。",
      color: "#59667c",
      note: "9 月 10 日是 36.8（括号里的纯文本子集为 39.1）；8 月 Pro 的 42.7 才是这张图的最高点，10 月 17 日为 42.6。",
      points: [
        { date: "04.24", model: "V4-Pro Preview", value: 37.7 },
        { date: "07.31", model: "V4-Flash-0731", value: 37.8 },
        { date: "08.13", model: "V4-Pro-0813", value: 42.7 },
        { date: "09.10", model: "V4.1-Flash", value: 36.8 },
        { date: "10.17", model: "V4.1-Flash-1017", value: 42.6 }
      ]
    }
  ]
};
