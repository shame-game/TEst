"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Re_Project_Read_One, Re_Project_Read_User } from "@/data/getdata";
import CircularProgress from '@mui/material/CircularProgress';
import Backdrop from '@mui/material/Backdrop';
import fetchApi from "@/utils/fetchApi";
export default function SettingNoti({ data }) {
  const [isLoading, setIsLoading] = useState(false);
  const route = useRouter()
  // Lấy giá trị ban đầu (initial) cho 2 nhóm
  const initialGroup1 = data.noti.a ? data.noti.a : "3";
  const initialGroup2 = data.noti.b ? data.noti.b : "3";

  // Khởi tạo state với giá trị ban đầu
  const [group1, setGroup1] = useState(initialGroup1);
  const [group2, setGroup2] = useState(initialGroup2);

  // Hàm render nhóm radio
  const renderRadioGroup = (groupName, selectedValue, setValue, options) => (
    <div
      style={{
        padding: 16,
        borderRadius: 5,
        background: "var(--background)",
        marginTop: 8,
        display: "flex",
        flexDirection: "column",
        gap: 12,
        border: 'thin solid var(--border)'
      }}
    >
      {options.map((option) => (
        <label
          key={option.value}
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            cursor: "pointer",
            gap: 12,
          }}
        >
          <p className="text_4" style={{ margin: 0 }}>
            {option.label}
          </p>
          <input
            type="radio"
            name={groupName}
            value={option.value}
            checked={selectedValue === option.value}
            onChange={(e) => setValue(e.target.value)}
            style={{ cursor: "pointer", outline: "none" }}
          />
        </label>
      ))}
    </div>
  );

  // Kiểm tra xem người dùng đã thay đổi giá trị so với ban đầu chưa
  const hasChanged = group1 !== initialGroup1 || group2 !== initialGroup2;

  // Hàm gọi API khi bấm nút Lưu
  const handleSave = async () => {
    let updatedNoti = { ...data.noti };
    if (group1 !== initialGroup1) {
      updatedNoti.a = group1;
    }
    if (group2 !== initialGroup2) {
      updatedNoti.b = group2;
    }
    let datax = {
      noti: updatedNoti,
      id: data._id,
    };
    setIsLoading(true)
    fetchApi('/p_updatenoti', { method: 'POST', body: JSON.stringify(datax) })
    Re_Project_Read_One(data._id)
    Re_Project_Read_User()
    route.refresh()
    setIsLoading(false)
  };

  return (
    <>
      <div style={{ height: 1, background: "var(--border)", margin: "12px 0" }}></div>

      <div>
        <p className="text_3" style={{ padding: "8px 16px" }}>
          Thông báo công việc chính
        </p>
        {renderRadioGroup("group1", group1, setGroup1, [
          { label: "Thông báo khi có công việc được tạo", value: "1" },
          { label: "Chỉ thông báo khi có công việc được tạo và được duyệt", value: "2" },
          { label: "Tắt thông báo", value: "3" },
        ])}
      </div>

      {/* <div style={{ height: 1, background: "var(--border)", margin: "12px 0" }}></div>

      <div>
        <p className="text_3" style={{ padding: "8px 16px" }}>
          Thông báo công việc con
        </p>
        {renderRadioGroup("group2", group2, setGroup2, [
          { label: "Thông báo khi có công việc hoàn thành", value: "1" },
          { label: "Chỉ thông báo khi có công việc hoàn thành và được duyệt", value: "2" },
          { label: "Tắt thông báo", value: "3" },
        ])}
      </div> */}

      {/* Nút Lưu, chỉ active khi hasChanged = true */}
      <div
        onClick={hasChanged ? handleSave : undefined}
        style={{
          padding: "9px 12px",
          borderRadius: 3,
          background: hasChanged ? "var(--main)" : "gray",
          color: "white",
          width: "max-content",
          marginTop: 12,
          cursor: hasChanged ? "pointer" : "not-allowed",
          opacity: hasChanged ? 1 : 0.6,
        }}
      >
        Lưu cập nhật
      </div>
      <Backdrop
        sx={{ color: '#fff', zIndex: 99 }}
        open={isLoading} >
        <CircularProgress color="inherit" />
      </Backdrop>
    </>
  );
}
