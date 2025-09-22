import { useMemo, useState } from "react";

type Grade = "A" | "B+" | "B" | "C+" | "C" | "D+" | "D" | "F" | "W";
interface Course { id: string; name: string; grade: Grade; }

/** 'W' ไม่คิดรวม GPA, 'F' = 0.00 และนับในตัวหาร */
const GRADE_POINTS: Record<Exclude<Grade, "W">, number> = {
  A: 4.0, "B+": 3.5, B: 3.0, "C+": 2.5, C: 2.0, "D+": 1.5, D: 1.0, F: 0.0,
};

const GRADE_OPTIONS: Grade[] = ["A","B+","B","C+","C","D+","D","F","W"];

export default function GPAApp() {
  const [subject, setSubject] = useState("");
  const [grade, setGrade]   = useState<Grade>("A");
  const [courses, setCourses] = useState<Course[]>([]);
  const [gpa, setGpa] = useState<number | null>(null);

  const canAdd = subject.trim() !== "";

  const addCourse = () => {
    if (!canAdd) return;
    const id = (crypto as any)?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`;
    const newItem: Course = { id, name: subject.trim(), grade };
    setCourses(prev => [newItem, ...prev]);
    setSubject("");
    setGrade("A");
    setGpa(null);
  };

  const deleteCourse = (id: string) => {
    setCourses(prev => prev.filter(c => c.id !== id));
    setGpa(null);
  };

  const calculateGPA = () => {
    const countable = courses.filter(c => c.grade !== "W");
    if (countable.length === 0) { setGpa(null); return; }
    const total = countable.reduce((sum, c) =>
      sum + GRADE_POINTS[c.grade as Exclude<Grade,"W">], 0
    );
    setGpa(total / countable.length);
  };

  const stats = useMemo(() => {
    const total = courses.length;
    const w = courses.filter(c => c.grade === "W").length;
    const counted = total - w;
    const f = courses.filter(c => c.grade === "F").length;
    return { total, counted, w, f };
  }, [courses]);

  return (
    <div className="card">
      <h1> GPA Calculator (Simple)</h1>

      <div className="row">
        <div className="col">
          <label htmlFor="subject">รายวิชา</label>
          <input
            id="subject"
            type="text"
            placeholder="เช่น Data Structures"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && canAdd) addCourse(); }}
          />
        </div>

        <div className="col">
          <label htmlFor="grade">เกรด</label>
          <select
            id="grade"
            value={grade}
            onChange={(e) => setGrade(e.target.value as Grade)}
          >
            {GRADE_OPTIONS.map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
        </div>

        <div className="col col-btn">
          <button className="btn primary" onClick={addCourse} disabled={!canAdd}>
            เพิ่มวิชา
          </button>
        </div>
      </div>

      <p className="meta">
        ทั้งหมด: {stats.total} | นับคำนวณ: {stats.counted} | W: {stats.w} | F: {stats.f}
      </p>

      <ul className="list">
        {courses.length === 0 && <li className="empty">ยังไม่มีรายการ</li>}

        {courses.map((c) => (
          <li key={c.id} className="item">
            <div className="name">{c.name}</div>
            <div
              className={`grade ${c.grade === "F" ? "f-grade" : ""}`}
              title={c.grade === "W" ? "ไม่คิดรวมใน GPA" : ""}
            >
              {c.grade}
            </div>
            <button className="btn danger" onClick={() => deleteCourse(c.id)}>ลบ</button>
          </li>
        ))}
      </ul>

      <div className="actions">
        <button className="btn" onClick={() => setCourses([])}>ล้างรายการ</button>
        <button className="btn secondary" onClick={calculateGPA}>คำนวณ GPA</button>
      </div>

      <div className="result">ผลลัพธ์ GPA: {gpa === null ? "-" : gpa.toFixed(2)}</div>
      <small className="note">หมายเหตุ: 'W' ไม่ถูกนับใน GPA | 'F' = 0.00 และนับรวมในตัวหาร</small>
    </div>
  );
}
