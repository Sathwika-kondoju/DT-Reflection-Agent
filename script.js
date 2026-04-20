let nodes = {};
let current = "START";

let state = {
  axis1: {internal:0, external:0},
  axis2: {contribution:0, entitlement:0},
  axis3: {self:0, team:0, others:0}
};

fetch("../tree/reflection-tree.json")
.then(res => res.json())
.then(data => {
  data.nodes.forEach(n => nodes[n.id] = n);
  run();
});

function run() {
  let node = nodes[current];
  let q = document.getElementById("question");
  let opt = document.getElementById("options");

  opt.innerHTML = "";
  q.innerText = node.text || "";

  if (node.type === "question") {
    node.options.forEach((o, i) => {
      let btn = document.createElement("button");
      btn.innerText = o;
      btn.onclick = () => {
        if (node.signal) {
          let [axis, type] = node.signal[i].split(":");
          state[axis][type]++;
        }
        current = typeof node.next === "object" ? node.next[o] : node.next;
        run();
      };
      opt.appendChild(btn);
    });
  }

  else if (node.type === "summary_dynamic") {
    q.innerText = generateSummary();
    current = "END";
  }

  else if (node.type === "end") {
    q.innerText = node.text;
  }

  else {
    current = node.next;
    run();
  }
}

function generateSummary() {
  let a1 = state.axis1.internal >= state.axis1.external ? "took ownership" : "felt controlled by circumstances";
  let a2 = state.axis2.contribution >= state.axis2.entitlement ? "contributed actively" : "expected more than contributed";
  let a3 = state.axis3.others >= state.axis3.self ? "thought beyond yourself" : "focused mainly on yourself";

  return `Today you ${a1}, ${a2}, and ${a3}. Growth comes from noticing and adjusting these patterns daily.`;
}