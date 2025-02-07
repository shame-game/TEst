"use client";

import { useEffect, useState } from "react";
import styles from "./checker.module.css";
import { Logout, Close } from "./logout";
import Link from "next/link";

import fetchApi from "@/utils/fetchApi";
// Hoặc bạn có thể tự dùng fetch(...) nếu muốn

export default function CheckerClient({ id, token, user }) {
  const [icon, setIcon] = useState(true);
  const [messenger, setMessenger] = useState("Đã duyệt công việc thành công");
  const [mes, setMes] = useState(["Trống", "Trống", "Trống", "Trống", "Trống"]);

  useEffect(() => {
    async function runLogic() {
      try {
        // Nếu token không có => xử lý hoặc thông báo lỗi
        if (!token) {
          setIcon(false);
          setMessenger("Không tìm thấy token hoặc chưa đăng nhập!");
          return;
        }

        // Tách id: vd: "sub_123" => ["sub","123"] hoặc "task_456" => ["task","456"]
        const splitted = id.split("_");
        const type = splitted[0];
        const realId = splitted[1];

        if (type === "sub") {
          // Gọi API bên client => /check_clone
          const g = await fetchApi("/check_clone", {
            method: "POST",
            body: { subId: realId },
          });
          console.log("Result /check_clone:", g);

          if (g.air) {
            if (g.air !== 2) {
              setMessenger(g.mes);
              setIcon(false);
              setMes(["Trống", "Trống", "Trống", "Trống", "Trống"]);
            } else {
              // air = 2
              setMessenger(g.mes);
              setIcon(false); 
              const dataG = g.data;
              const day =
                dataG.sub.startDate === dataG.sub.endDate
                  ? `Trong ngày ${dataG.sub.endDate}`
                  : `${dataG.sub.startDate} - ${dataG.sub.endDate}`;

              setMes([
                dataG.project,
                dataG.sub.name,
                dataG.sub.doer.name,
                day,
                dataG.checker,
              ]);
            }
          } else {
            // Trường hợp g không có trường air => coi như thành công
            console.log(g);

            const day =
              g.sub.startDate === g.sub.endDate
                ? `Trong ngày ${g.sub.endDate}`
                : `${g.sub.startDate} - ${g.sub.endDate}`;
            setMes([
              g.project,
              g.sub.name,
              g.sub.doer.name,
              day,
              g.checker,
            ]);
          }
        } else {
          // type === "task"
          // Gọi /api/task_one
          const tRes = await fetch(`${process.env.NEXT_PUBLIC_URL}/api/task_one`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ source: 1, task: realId }),
          });

          let t = await tRes.json();
          console.log("Result /task_one:", t);

          if (t.air !== 2) {
            setMessenger(t.mes);
            setIcon(false);
            setMes(["Trống", "Trống", "Trống", "Trống", "Trống"]);
          } else {
            // air=2 => tiếp tục check_task
            const g = await fetchApi("/check_task", {
              method: "POST",
              body: { _id: realId, source: 1 },
            });
            console.log("Result /check_task:", g);

            if (g.air) {
              if (g.air !== 2) {
                setMessenger(g.mes);
                setIcon(false);
              } else {
                setMessenger(g.mes);
                setIcon(false);
              }
            } else {
              // g.air không tồn tại => icon = true
              setIcon(true);
            }

            const day =
              t.data.startDate === t.data.endDate
                ? `Trong ngày ${t.data.endDate.split("T")[0]}`
                : `${t.data.startDate.split("T")[0]} - ${t.data.endDate.split("T")[0]}`;

            setMes([
              t.data.project.name,
              t.data.name,
              t.data.doer.name,
              day,
              // Nút thứ 5 (nếu bạn muốn hiển thị) => tuỳ nhu cầu
            ]);
          }
        }
      } catch (err) {
        console.error(err);
        setIcon(false);
        setMessenger("Đã xảy ra lỗi khi xử lý yêu cầu!");
      }
    }

    runLogic();
  }, [id, token]);

  return (
    <div style={{ marginRight: 70, width: "calc(100% - 70px)", height: "100%" }}>
      <div
        style={{
          margin: "0 auto",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          width: 600,
          background: "white",
          borderRadius: 8,
          boxShadow: "rgba(99, 99, 99, 0.2) 0px 2px 8px 0px",
          maxWidth: "100%",
        }}
      >
        <div className="text_4_m" style={{ marginBottom: 16 }}>
          Bạn đang đăng nhập với tên <strong>{user?.user?.Name || "Chưa đăng nhập"}</strong>
          <Logout />
        </div>

        {/* Icon hiển thị "success" hoặc "error" */}
        {icon ? (
          <div className={`${styles.successIcon} ${styles.success}`}>
            <div className={styles.successCircularLineLeft}></div>
            <span className={styles.successLineTip}></span>
            <span className={styles.successLineLong}></span>
            <div className={styles.successRing}></div>
            <div className={styles.successFix}></div>
            <div className={styles.successCircularLineRight}></div>
          </div>
        ) : (
          <div
            className={`${styles.swal2Icon} ${styles.swal2Error} ${styles.swal2IconShow}`}
            style={{ display: "flex" }}
          >
            <span className={styles.swal2XMark}>
              <span
                className={`${styles.swal2XMarkLine} ${styles.swal2XMarkLineLeft}`}
              />
              <span
                className={`${styles.swal2XMarkLine} ${styles.swal2XMarkLineRight}`}
              />
            </span>
          </div>
        )}

        <p className="text_1" style={{ fontSize: 36, marginBottom: 8 }}>
          {icon ? "Thành công!" : "Lỗi!"}
        </p>
        <p className="text_3_m">{messenger}</p>

        {/* Thông tin công việc */}
        <div
          style={{
            borderTop: "thin solid #c6c6c6",
            width: "80%",
            margin: "16px auto",
            textAlign: "center",
            display: "flex",
            flexDirection: "column",
            gap: 12,
            padding: "16px 0",
          }}
        >
          <div>
            <p className="text_3" style={{ textAlign: "center", marginBottom: 3 }}>
              Dự án
            </p>
            <p className="text_3_m" style={{ textAlign: "center" }}>
              {mes[0]}
            </p>
          </div>
          <div>
            <p className="text_3" style={{ textAlign: "center", marginBottom: 3 }}>
              Tên công việc
            </p>
            <p className="text_3_m" style={{ textAlign: "center" }}>
              {mes[1]}
            </p>
          </div>
          <div>
            <p className="text_3" style={{ textAlign: "center", marginBottom: 3 }}>
              Thời gian làm
            </p>
            <p className="text_3_m" style={{ textAlign: "center" }}>
              {mes[3]}
            </p>
          </div>
          <div>
            <p className="text_3" style={{ textAlign: "center", marginBottom: 3 }}>
              Người thực hiện
            </p>
            <p className="text_3_m" style={{ textAlign: "center" }}>
              {mes[2]}
            </p>
          </div>
        </div>

        <div
          style={{
            borderTop: "thin solid #c6c6c6",
            width: "80%",
            margin: "16px auto 0 auto",
            textAlign: "center",
            display: "flex",
            justifyContent: "center",
            gap: 12,
            paddingTop: 16,
          }}
        >
          <Close />
          <Link href={"/"}>
            <div
              style={{
                padding: "8px 12px",
                borderRadius: 3,
                background: "var(--main)",
                color: "white",
                cursor: "pointer",
              }}
            >
              Đi tới trang chính
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
