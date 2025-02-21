"use client";

import { useEffect, useState } from "react";
import { Autocomplete, TextField, Button, CircularProgress } from "@mui/material";
import Link from "next/link";
import styles from "./checker.module.css";
import { Logout, Close } from "./logout";
import fetchApi from "@/utils/fetchApi";
import { Re_Task_Read_One } from "@/data/getdata";

export default function CheckerClient({ id, token, user }) {
  const [score, setScore] = useState(null);
  const [hasPickedScore, setHasPickedScore] = useState(false);
  const [load, setLoad] = useState(false);
  const [icon, setIcon] = useState(true);
  const [messenger, setMessenger] = useState("Đã duyệt công việc thành công");
  const [mes, setMes] = useState(["Trống", "Trống", "Trống", "Trống", "Trống"]);
  const scoreList = Array.from({ length: 11 }, (_, i) => i);
  const splitted = id.split("_");
  const type = splitted[0];
  const realId = splitted[1];

  useEffect(() => {
    if (type === "tas") {
      setHasPickedScore(true);
    }
  }, [type]);

  async function runLogic() {
    try {
      if (!token) {
        setIcon(false);
        setMessenger("Không tìm thấy token hoặc chưa đăng nhập!");
        setLoad(true);
        return;
      }
      if (type === "sub") {
        const g = await fetchApi("/check_clone", {
          method: "POST",
          body: { subId: realId, status: true, point: score },
        });
        if (g?.air) {
          if (g.air !== 2) {
            setMessenger(g.mes);
            setIcon(false);
            setMes(["Trống", "Trống", "Trống", "Trống", "Trống"]);
          } else {
            setMessenger(g.mes);
            setIcon(true);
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
          const day =
            g.sub.startDate === g.sub.endDate
              ? `Trong ngày ${g.sub.endDate}`
              : `${g.sub.startDate} - ${g.sub.endDate}`;
          setIcon(true);
          setMes([g.project, g.sub.name, g.sub.doer.name, day, g.checker]);
        }
        Re_Task_Read_One(realId);
      } else if (type === "tas") {
        const tRes = await fetch("/api/task_one", {
          method: "POST",
          body: JSON.stringify({ task: realId }),
        });
        let t = await tRes.json();
        if (t.air !== 2) {
          setMessenger(t.mes);
          setIcon(false);
          setMes(["Trống", "Trống", "Trống", "Trống", "Trống"]);
        } else {
          const g = await fetchApi("/check_task", {
            method: "POST",
            body: { _id: realId },
          });
          if (g.air) {
            if (g.air !== 2) {
              setMessenger(g.mes);
              setIcon(false);
            } else {
              setMessenger(g.mes);
              setIcon(true);
            }
          } else {
            setIcon(true);
          }
          const day =
            t.data.startDate === t.data.endDate
              ? `Trong ngày ${t.data.endDate.split("T")[0]}`
              : `${t.data.startDate.split("T")[0]} - ${
                  t.data.endDate.split("T")[0]
                }`;
          setMes([t.data.project.name, t.data.name, t.data.doer.name, day]);
        }
        Re_Task_Read_One(realId);
      } else if (type === "mor") {
        const tRes = await fetch("/api/taskmore_check", {
          method: "POST",
          body: JSON.stringify({ id: realId, point: score }),
        });
        let t = await tRes.json();
        setMessenger(t.mes);
        if (t.air === 2) {
          setIcon(true);
        } else {
          setIcon(false);
        }
      }
      setLoad(true);
    } catch (err) {
      console.error(err);
      setIcon(false);
      setMessenger("Đã xảy ra lỗi khi xử lý yêu cầu!");
      setLoad(true);
    }
  }

  useEffect(() => {
    if (hasPickedScore) {
      setLoad(false);
      runLogic();
    }
  }, [hasPickedScore]);

  return (
    <div
      style={{
        position: "fixed",
        maxWidth: "100%",
        height: "100%",
        width: 500,
        top: "50%",
        left: "50%",
        transform: "translate(-50%,-50%)",
        overflow: "hidden",
        overflowY: "auto",
      }}
    >
      <div
        style={{
          minHeight: "100%",
          height: "max-content",
          display: "flex",
          padding: "32px 0",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "flex-start",
          background: "white",
          boxShadow: "rgba(16, 8, 8, 0.1) 0px 2px 2px 0px",
          width: "100%",
        }}
      >
        <div className="text_4_m" style={{ marginBottom: 16 }}>
          Bạn đang đăng nhập với tên <strong>{user?.user?.Name || "Chưa đăng nhập"}</strong>{" "}
          <Logout />
        </div>
        {type !== "tas" ? (
          !hasPickedScore ? (
            <div style={{ margin: "16px 0", textAlign: "center" }}>
              <p className="text_3_m" style={{ marginBottom: 8 }}>
                Đánh giá công việc:
              </p>
              <Autocomplete
                options={scoreList}
                getOptionLabel={(option) => String(option)}
                style={{ width: 200 }}
                value={score}
                onChange={(_, newValue) => setScore(newValue)}
                renderInput={(params) => (
                  <TextField {...params} label="Chọn điểm" />
                )}
                size="small"
              />
              <Button
                variant="contained"
                sx={{ mt: 2 }}
                onClick={() => {
                  if (score !== null) {
                    setHasPickedScore(true);
                  } else {
                    alert("Hãy chọn ít nhất một giá trị trước!");
                  }
                }}
              >
                Xác nhận
              </Button>
            </div>
          ) : !load ? (
            <CircularProgress sx={{ margin: "24px 0" }} />
          ) : icon ? (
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
          )
        ) : !load ? (
          <CircularProgress sx={{ margin: "24px 0" }} />
        ) : icon ? (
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
        <p className="text_1" style={{ fontSize: 24, marginBottom: 8 }}>
          {load ? (icon ? "Thành công!" : "Lỗi!") : "(Đang xử lý...)"}
        </p>
        {load && (
          <p className="text_3_m" style={{ textAlign: "center" }}>
            {messenger}
          </p>
        )}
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
