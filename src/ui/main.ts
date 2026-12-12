// หน้าจอ: DOM และ event (CP5–CP6)
// main.ts ไม่มีกฎของระบบเอง ทุกปุ่มเรียกฟังก์ชันใน borrowRules.ts
// ลำดับทุกครั้ง: event → กฎ → saveItems → render
import type { Equipment } from "../types";
import { loadItems, saveItems } from "../data/store";
import {
  listAvailable,
  borrowItem,
  returnItem,
  addItem,
  removeItem,
} from "../domain/borrowRules";
// CP5–CP6: import ฟังก์ชันที่ต้องใช้เพิ่ม เช่น
// import { listAvailable, borrowItem } from "../domain/borrowRules";
// import { saveItems } from "../data/store";

// ผู้ยืมของแอปนี้
const USER_ID = "ก้อง";

// ---------- หา element ----------
// querySelector อาจได้ null และได้ type กว้าง ๆ เป็น Element
// จึงเช็คด้วย instanceof ก่อนใช้ (ห้ามใช้ ! หรือ as)
const list = document.querySelector("#equipment-list");
const summary = document.querySelector("#summary");
const message = document.querySelector("#message");
const addForm = document.querySelector("#add-form");
const newName = document.querySelector("#new-name");
if (!(list instanceof HTMLUListElement)) throw new Error('ไม่พบ <ul id="equipment-list">');
if (!(summary instanceof HTMLParagraphElement)) throw new Error('ไม่พบ <p id="summary">');
if (!(message instanceof HTMLParagraphElement)) throw new Error('ไม่พบ <p id="message">');
if (!(addForm instanceof HTMLFormElement)) throw new Error('ไม่พบ <form id="add-form">');
if (!(newName instanceof HTMLInputElement)) throw new Error('ไม่พบ <input id="new-name">');

// ---------- state ----------
// ข้อมูลอยู่ที่ตัวแปรนี้ที่เดียว หน้าจอวาดจากตัวแปรนี้
let items: Equipment[] = loadItems();

// ---------- แสดงข้อความ ----------
// ส่งข้อความว่าง "" เพื่อซ่อน
const showMessage = (text: string, kind: "error" | "info" = "error"): void => {
  message.textContent = text;
  message.dataset.kind = kind;
  message.hidden = text === "";
};

// ---------- CP5 render ----------
const render = (current: readonly Equipment[]): void => {
  summary.textContent = `มีอุปกรณ์ ${current.length} รายการ · ว่าง ${listAvailable(current).length}`;
  list.replaceChildren();

  for (const item of current) {
    const li = document.createElement("li");

    const label = document.createElement("span");
    const statusText =
      item.status === "available" ? "ว่าง" : `${item.borrowedBy ?? ""}ยืม`;
    label.textContent = `${item.name} · ${statusText}`;
    li.append(label);

    const actionBtn = document.createElement("button");
    actionBtn.type = "button";
    actionBtn.dataset.id = String(item.id);
    if (item.status === "available") {
      actionBtn.dataset.action = "borrow";
      actionBtn.textContent = "ยืม";
    } else {
      actionBtn.dataset.action = "return";
      actionBtn.textContent = "คืน";
    }
    li.append(actionBtn);

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.dataset.action = "remove";
    removeBtn.dataset.id = String(item.id);
    removeBtn.textContent = "ลบ";
    li.append(removeBtn);

    list.append(li);
  }
};

// ---------- CP6 event ----------
addForm.addEventListener("submit", (event) => {
  event.preventDefault();
  try {
    items = addItem(items, newName.value);
    saveItems(items);
    newName.value = "";
    showMessage("");
    render(items);
  } catch (err) {
    showMessage(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
  }
});

list.addEventListener("click", (event) => {
  const button = event.target;
  if (!(button instanceof HTMLButtonElement)) return;

  const action = button.dataset.action;
  const id = Number(button.dataset.id);
  if (Number.isNaN(id)) return;

  try {
    if (action === "borrow") {
      items = borrowItem(items, id, USER_ID);
    } else if (action === "return") {
      items = returnItem(items, id);
    } else if (action === "remove") {
      items = removeItem(items, id);
    } else {
      return;
    }
    saveItems(items);
    showMessage("");
    render(items);
  } catch (err) {
    showMessage(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
  }
});

render(items);
showMessage(`ยืมในชื่อ ${USER_ID}`, "info");