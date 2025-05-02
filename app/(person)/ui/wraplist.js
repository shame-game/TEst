'use client';

import React from 'react';
import { useState, useMemo } from 'react';
import Pagination from '@mui/material/Pagination';
import { Avatar } from '@mui/material';
import Box from '@mui/material/Box';
import Tooltip from '@mui/material/Tooltip';
import Personnel_create from './create';
import Personnal_Update_User from './update';
import { Role_user } from '@/data/datal';
import ReportPopup from '@/components/(big)/task/report/repo';

const svg_eye = (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width={18} height={18} fill="var(--text)">
    <path d="M256 512A256 256 0 1 0 256 0a256 256 0 1 0 0 512zM216 336l24 0 0-64-24 0c-13.3 0-24-10.7-24-24s10.7-24 24-24l48 0c13.3 0 24 10.7 24 24l0 88 8 0c13.3 0 24 10.7 24 24s-10.7 24-24 24l-80 0c-13.3 0-24-10.7-24-24s10.7-24 24-24zm40-208a32 32 0 1 1 0 64 32 32 0 1 1 0-64z" />
  </svg>
);

let tasks = [
  {
    "_id": "67aab809c02c6d91aa6b0662",
    "project": "676a650a56fbb1448b7eb4a9",
    "name": "Trợ giảng An toàn thông tin",
    "detail": "Nhật Trợ giảng\nsoạn slide, video, bài tập\nchấm điểm, quản lý lms \n\nTài nguyên:\nhttps://drive.google.com/drive/folders/1xKGnwgWNLvxvrSAXNmERYBA44p8qssxR?usp=drive_link\n",
    "doer": "6762910bde346bebebe17b45",
    "checker": "67623f92ff4cbf036c3ef47d",
    "startDate": "2025-02-11T00:00:00.000Z",
    "endDate": "2025-06-11T00:00:00.000Z",
    "notes": "",
    "doerDone": false,
    "checkerDone": false,
    "linkDrive": "1YWITmp2K0E4f6OFVgDIXC15MTV5Jrjck",
    "taskCategory": "67624beb773c70dff71750e9",
    "createdAt": "2025-02-11T02:38:01.298Z",
    "updatedAt": "2025-04-20T04:14:14.919Z",
    "__v": 0,
    "subTask": [
      {
        "name": "Cấu hình Lms khóa học An toàn thông tin",
        "taskCategory": "67624beb773c70dff71750e9",
        "startDate": "2025-02-25",
        "endDate": "2025-02-26",
        "detail": "-Up Slide các chương an toàn thông tin\n-Cấu hình tài liệu tham khảo\n-Cấu hình thông tin giảng viên và bố cục",
        "notes": "",
        "doer": "6762910bde346bebebe17b45",
        "done": true,
        "checkdone": [],
        "foundation": [],
        "publist": null,
        "_id": "67c66b18cda435c3bcedf535",
        "feedback": []
      },
      {
        "name": "Soạn slide chương 1 Khái quát về an toàn thông tin",
        "taskCategory": "67624beb773c70dff71750e9",
        "startDate": "2025-02-11",
        "endDate": "2025-02-15",
        "detail": "Soạn slide chương 1 Khái quát về an toàn thông tin",
        "notes": "",
        "doer": "6762910bde346bebebe17b45",
        "done": true,
        "checkdone": [],
        "foundation": [],
        "publist": null,
        "_id": "67c66bc7cda435c3bcedf559",
        "feedback": []
      },
      {
        "name": "soạn slide chương 2 CÁC DẠNG TẤN CÔNG VÀ PHẦN MỀM ĐỘC HẠI",
        "taskCategory": "67624beb773c70dff71750e9",
        "startDate": "2025-02-11",
        "endDate": "2025-02-18",
        "detail": "soạn slide chương 2 CÁC DẠNG TẤN CÔNG VÀ PHẦN MỀM ĐỘC HẠI",
        "notes": "",
        "doer": "6762910bde346bebebe17b45",
        "done": true,
        "checkdone": [],
        "foundation": [],
        "publist": null,
        "_id": "67c66c1ccda435c3bcedf588",
        "feedback": []
      },
      {
        "name": "Soạn slide chương 3 ĐẢM BẢO AN TOÀN THÔNG TIN DỰA TRÊN MÃ HÓA",
        "taskCategory": "67624beb773c70dff71750e9",
        "startDate": "2025-02-11",
        "endDate": "2025-02-20",
        "detail": "Soạn slide chương 3 ĐẢM BẢO AN TOÀN THÔNG TIN DỰA TRÊN MÃ HÓA",
        "notes": "",
        "doer": "6762910bde346bebebe17b45",
        "done": true,
        "checkdone": [],
        "foundation": [],
        "publist": null,
        "_id": "67c66c4acda435c3bcedf5a5",
        "feedback": []
      },
      {
        "name": "Chấm bài kiểm tra thường xuyên ",
        "taskCategory": "67624beb773c70dff71750e9",
        "startDate": "2025-04-14",
        "endDate": "2025-04-14",
        "detail": "https://docs.google.com/spreadsheets/d/1aDVIbAZIXFprkbQgujxRHKGdCzl5isDjjBjLdD5n61w/edit?gid=1453901022#gid=1453901022",
        "notes": "",
        "doer": "6762910bde346bebebe17b45",
        "done": true,
        "checkdone": [],
        "foundation": [],
        "publist": null,
        "_id": "67ff5c7c14cadb7619dae0a2",
        "feedback": []
      },
      {
        "name": "Chuẩn bị nội dung kiểm tra giữa kì ",
        "taskCategory": "67624beb773c70dff71750e9",
        "startDate": "2025-04-01",
        "endDate": "2025-05-11",
        "detail": "- Ra các đề tài báo cáo và các tiêu chí chấm điểm\n- Chấm điểm bài báo cáo giữa kì",
        "notes": "",
        "doer": "6762910bde346bebebe17b45",
        "done": true,
        "checkdone": [],
        "foundation": [],
        "publist": null,
        "_id": "67ff603414cadb7619dae1cc",
        "feedback": []
      },
      {
        "name": "Soạn ngân hàng trắc nghiệm chương 1, 2, 3, 4, 5 ",
        "taskCategory": "67624beb773c70dff71750e9",
        "startDate": "2025-04-16",
        "endDate": "2025-04-16",
        "detail": "Soạn ngân hàng trắc nghiệm chương 1, 2, 3, 4, 5 ",
        "notes": "",
        "doer": "6762910bde346bebebe17b45",
        "done": true,
        "checkdone": [],
        "foundation": [],
        "publist": null,
        "_id": "6804749314cadb7619db01e6",
        "feedback": []
      }
    ]
  },
  {
    "_id": "67c66d8d09a6b0675f3543e5",
    "project": "676a650a56fbb1448b7eb4a9",
    "name": "Hệ thống digitalmark",
    "detail": "Xây dựng Hệ thống digittamlmark\n",
    "doer": "6762910bde346bebebe17b45",
    "checker": "67623f92ff4cbf036c3ef47d",
    "startDate": "2025-03-04T00:00:00.000Z",
    "endDate": "2025-03-04T00:00:00.000Z",
    "notes": "",
    "doerDone": false,
    "checkerDone": false,
    "linkDrive": "1ELv61AqADxI93Uf2KdQu-qwNsn1kVkT8",
    "taskCategory": "67624beb773c70dff71750e9",
    "createdAt": "2025-03-04T03:03:41.975Z",
    "updatedAt": "2025-03-04T03:09:49.629Z",
    "__v": 0,
    "subTask": [
      {
        "name": "Chuyển đổi cấu hình từ vercel sang vps digitalmark",
        "taskCategory": "67624beb773c70dff71750e9",
        "startDate": "2025-03-04",
        "endDate": "2025-03-04",
        "detail": "Chuyển đổi cấu hình từ vercel sang vps digitalmark",
        "notes": "",
        "doer": "6762910bde346bebebe17b45",
        "done": true,
        "checkdone": [],
        "foundation": [],
        "publist": null,
        "_id": "67c66d8ecda435c3bcedf635",
        "feedback": []
      },
      {
        "name": "Cấu hình docker quản lý hệ thống vps",
        "taskCategory": "67624beb773c70dff71750e9",
        "startDate": "2025-03-04",
        "endDate": "2025-03-04",
        "detail": "Cấu hình docker quản lý hệ thống vps",
        "notes": "",
        "doer": "6762910bde346bebebe17b45",
        "done": true,
        "checkdone": [],
        "foundation": [],
        "publist": null,
        "_id": "67c66d8ecda435c3bcedf63b",
        "feedback": []
      }
    ]
  },
  {
    "_id": "67d77a8805a9435b9731bc09",
    "project": "676a650a56fbb1448b7eb4a9",
    "name": "KHKT",
    "detail": "- Quản lý \n- Kiểm soát các đề tài KHKT\n+Quản lý đề tài khoa học kĩ thuật+",
    "doer": "6762910bde346bebebe17b45",
    "checker": "67623f92ff4cbf036c3ef47d",
    "startDate": "2025-03-17T00:00:00.000Z",
    "endDate": "2025-03-30T00:00:00.000Z",
    "notes": "",
    "doerDone": false,
    "checkerDone": false,
    "linkDrive": "1FEytsY5PwFblCh6Lmg_OeK7gmTbHYiwM",
    "taskCategory": "67624beb773c70dff71750e9",
    "createdAt": "2025-03-17T01:27:36.564Z",
    "updatedAt": "2025-04-16T07:38:46.643Z",
    "__v": 0,
    "subTask": [
      {
        "name": "Quản lý đề tài khoa học kĩ thuật",
        "taskCategory": "67624beb773c70dff71750e9",
        "startDate": "2025-03-17",
        "endDate": "2025-03-30",
        "detail": "Quản lý đề tài khoa học kĩ thuật",
        "notes": "",
        "doer": "6762910bde346bebebe17b45",
        "done": true,
        "checkdone": [],
        "foundation": [],
        "publist": null,
        "_id": "67d77a89cda435c3bceeff3a",
        "feedback": []
      },
      {
        "name": "Dạy học buổi 2 - Cách sử dụng chatGPT viết pomrpt báo cáo",
        "taskCategory": "67624beb773c70dff71750e9",
        "startDate": "2025-04-05",
        "endDate": "2025-04-05",
        "detail": "-Hướng dẫn lớp cách sử dụng chatGPT viết pomrpt báo cáo đề tài khoa học kĩ thuật",
        "notes": "",
        "doer": "6762910bde346bebebe17b45",
        "done": true,
        "checkdone": [],
        "foundation": [],
        "publist": null,
        "_id": "67ff5db914cadb7619dae0de",
        "feedback": []
      },
      {
        "name": "Trợ giảng buổi 3 - Thực hành chatGPT để viết prompt báo cáo & chốt đề tài(Tiết 2)",
        "taskCategory": "67624beb773c70dff71750e9",
        "startDate": "2025-04-12",
        "endDate": "2025-04-12",
        "detail": "Thực hành chatGPT để viết prompt báo cáo & chốt đề tài(Tiết 2)",
        "notes": "",
        "doer": "6762910bde346bebebe17b45",
        "done": true,
        "checkdone": [],
        "foundation": [],
        "publist": null,
        "_id": "67ff5e0914cadb7619dae105",
        "feedback": []
      },
      {
        "name": "Hỗ trợ hoàn thành báo cáo khoa học kĩ thuật",
        "taskCategory": "67624beb773c70dff71750e9",
        "startDate": "2025-04-14",
        "endDate": "2025-04-14",
        "detail": "Hỗ trợ hoàn thành báo cáo khoa học kĩ thuật cho 3 đội nhóm\n-Lọc lại nội dung\n-format lại file \n-Bổ xung lại hình ảnh, danh sách linh kiện",
        "notes": "",
        "doer": "6762910bde346bebebe17b45",
        "done": true,
        "checkdone": [],
        "foundation": [],
        "publist": null,
        "_id": "67ff5e8314cadb7619dae135",
        "feedback": []
      }
    ]
  },
  {
    "_id": "67ff5c1b14cadb7619dae091",
    "name": "EPICS 7 & CINTANA",
    "project": "676a650a56fbb1448b7eb4a9",
    "detail": "EPICS 7 & CINTANA",
    "doer": "6762910bde346bebebe17b45",
    "checker": "67623f92ff4cbf036c3ef47d",
    "startDate": "2025-04-16T00:00:00.000Z",
    "endDate": "2025-04-16T00:00:00.000Z",
    "notes": "",
    "doerDone": false,
    "checkerDone": false,
    "linkDrive": "1ENaPvLdKUdkzVAglwvNc_7hW8hyypYL3",
    "taskCategory": "67624beb773c70dff71750e9",
    "subTask": [
      {
        "name": "Thiết kế slide PPT cho cuộc thi EPICS 7",
        "taskCategory": "67624beb773c70dff71750e9",
        "startDate": "2025-03-01",
        "endDate": "2025-03-11",
        "detail": "- Tìm kiếm khảo sát\n- Xây dựng nội dung",
        "notes": "",
        "doer": "6762910bde346bebebe17b45",
        "done": true,
        "checkdone": [],
        "foundation": [],
        "publist": null,
        "_id": "67ff5ee114cadb7619dae169",
        "feedback": []
      },
      {
        "name": "Thiết kế poster EPICS 7",
        "taskCategory": "67624beb773c70dff71750e9",
        "startDate": "2025-03-01",
        "endDate": "2025-04-11",
        "detail": "- Tìm kiếm khảo sát\n- Xây dựng hình ảnh & nội dung poster",
        "notes": "",
        "doer": "6762910bde346bebebe17b45",
        "done": true,
        "checkdone": [],
        "foundation": [],
        "publist": null,
        "_id": "67ff5f3014cadb7619dae188",
        "feedback": []
      },
      {
        "name": "Xây dựng kịch bản nói cho PPT & poster",
        "taskCategory": "67624beb773c70dff71750e9",
        "startDate": "2025-04-01",
        "endDate": "2025-04-11",
        "detail": "- Xây dựng kịch bản nói cho các thành viên theo nội dung của ppt\n- Xây dựng kịch bản nói cho các thành viên theo nội dung của poster",
        "notes": "",
        "doer": "6762910bde346bebebe17b45",
        "done": true,
        "checkdone": [],
        "foundation": [],
        "publist": null,
        "_id": "67ff5fe314cadb7619dae1b1",
        "feedback": []
      },
      {
        "name": "Xây dựng hệ thống cơ sở dữ liệu cho ứng dụng ",
        "taskCategory": "67624beb773c70dff71750e9",
        "startDate": "2025-04-07",
        "endDate": "2025-04-11",
        "detail": "Kho các api của hệ thống \nhttps://gym.s4h.edu.vn/api-docs/#/default/post_api_auth_login",
        "notes": "",
        "doer": "6762910bde346bebebe17b45",
        "done": true,
        "checkdone": [],
        "foundation": [],
        "publist": null,
        "_id": "67ff60b014cadb7619dae253",
        "feedback": []
      },
      {
        "name": "Hỗ trợ xây dựng ứng dụng GYMTECH",
        "taskCategory": "67624beb773c70dff71750e9",
        "startDate": "2025-04-01",
        "endDate": "2025-04-11",
        "detail": "-Xây dựng các trang: Trang chủ, danh sách bài đăng, thông tin người dùng, thông tin bài tập, kết nối ứng dụng với be socket",
        "notes": "",
        "doer": "6762910bde346bebebe17b45",
        "done": true,
        "checkdone": [],
        "foundation": [],
        "publist": null,
        "_id": "67ff610814cadb7619dae28b",
        "feedback": []
      }
    ],
    "createdAt": "2025-04-16T07:28:27.961Z",
    "updatedAt": "2025-04-16T07:49:30.726Z",
    "__v": 0
  },
  {
    "_id": "67ff5d4c14cadb7619dae0c1",
    "name": "Khóa học robo online",
    "project": "676a650a56fbb1448b7eb4a9",
    "detail": "Chuẩn bị danh sách thiết bị\n",
    "doer": "6762910bde346bebebe17b45",
    "checker": "67623f92ff4cbf036c3ef47d",
    "startDate": "2025-04-16T00:00:00.000Z",
    "endDate": "2025-04-16T00:00:00.000Z",
    "notes": "",
    "doerDone": false,
    "checkerDone": false,
    "linkDrive": "1t_kE8YViSlA81suUwlpsY2qffDKl1VJ-",
    "taskCategory": "67624beb773c70dff71750e9",
    "subTask": [],
    "createdAt": "2025-04-16T07:33:32.985Z",
    "updatedAt": "2025-04-16T07:33:32.985Z",
    "__v": 0
  },
  {
    "_id": "67ff634114cadb7619dae326",
    "name": "Trang webapp checkin sự kiện",
    "project": "676a650a56fbb1448b7eb4a9",
    "detail": "- Xây dựng trang web checkin sự kiện",
    "doer": "6762910bde346bebebe17b45",
    "checker": "67623f92ff4cbf036c3ef47d",
    "startDate": "2025-03-01T00:00:00.000Z",
    "endDate": "2025-03-18T00:00:00.000Z",
    "notes": "",
    "doerDone": false,
    "checkerDone": false,
    "linkDrive": "14jGZx-QA-iroMuRWarxgUoGq_DirJchb",
    "taskCategory": "67624beb773c70dff71750e9",
    "subTask": [
      {
        "name": "Xây dựng giao diện frame avt và trang quản lý frame",
        "taskCategory": "67624beb773c70dff71750e9",
        "startDate": "2025-03-01",
        "endDate": "2025-03-18",
        "detail": "Xây dựng giao diện frame avt và trang quản lý frame",
        "notes": "",
        "doer": "6762910bde346bebebe17b45",
        "done": true,
        "checkdone": [],
        "foundation": [],
        "publist": null,
        "_id": "67ff638f14cadb7619dae362",
        "feedback": []
      }
    ],
    "createdAt": "2025-04-16T07:58:57.541Z",
    "updatedAt": "2025-04-20T04:09:50.240Z",
    "__v": 0
  },
  {
    "_id": "67ff63cd14cadb7619dae372",
    "name": "Hệ thống AI ROBOTIC",
    "project": "676a650a56fbb1448b7eb4a9",
    "detail": "-Xây dựng các tính năng hệ thống ai robotic",
    "doer": "6762910bde346bebebe17b45",
    "checker": "67623f92ff4cbf036c3ef47d",
    "startDate": "2025-04-16T00:00:00.000Z",
    "endDate": "2025-04-16T00:00:00.000Z",
    "notes": "",
    "doerDone": false,
    "checkerDone": false,
    "linkDrive": "1BmaR5W2Ce4PXgPWB8hveeuDI3FbEJ4zM",
    "taskCategory": "67624beb773c70dff71750e9",
    "subTask": [
      {
        "name": "Xây dựng giao diện thống kê thiết bị ",
        "taskCategory": "67624beb773c70dff71750e9",
        "startDate": "2025-04-17",
        "endDate": "2025-04-01",
        "detail": "Xây dựng giao diện thống kê thiết bị ",
        "notes": "",
        "doer": "6762910bde346bebebe17b45",
        "done": true,
        "checkdone": [],
        "foundation": [],
        "publist": null,
        "_id": "67ff63ec14cadb7619dae37e",
        "feedback": []
      }
    ],
    "createdAt": "2025-04-16T08:01:17.319Z",
    "updatedAt": "2025-04-20T03:56:07.721Z",
    "__v": 0
  },
  {
    "_id": "67ff644d14cadb7619dae38f",
    "name": "Tháng 3,4",
    "project": "676a650a56fbb1448b7eb4a9",
    "detail": "- Các công việc khác",
    "doer": "6762910bde346bebebe17b45",
    "checker": "67623f92ff4cbf036c3ef47d",
    "startDate": "2025-04-16T00:00:00.000Z",
    "endDate": "2025-04-16T00:00:00.000Z",
    "notes": "",
    "doerDone": false,
    "checkerDone": false,
    "linkDrive": "1TvaECoz51uyXpalFxGTCxPOjos9b-5N0",
    "taskCategory": "67624beb773c70dff71750e9",
    "subTask": [
      {
        "name": "Xây dựng ppt cách sử dụng chat GPT",
        "taskCategory": "67624beb773c70dff71750e9",
        "startDate": "2025-04-01",
        "endDate": "2025-04-05",
        "detail": "Xây dựng ppt cách sử dụng chat GPT",
        "notes": "",
        "doer": "6762910bde346bebebe17b45",
        "done": true,
        "checkdone": [],
        "foundation": [],
        "publist": null,
        "_id": "67ff647214cadb7619dae39b",
        "feedback": []
      }
    ],
    "createdAt": "2025-04-16T08:03:25.744Z",
    "updatedAt": "2025-04-16T08:04:04.829Z",
    "__v": 0
  }
]

const StudentRow = React.memo(function StudentRow({ data }) {
  const data_role = Role_user()
  const user_role = data_role.filter((t) => t.value == data.Role)[0].label

  return (
    <div className="student-row">
      <div style={{ flex: 0.3 }}>
        <Avatar src={data.Avt} />
      </div>
      <p style={{ flex: 1 }} className="text_3_m">
        {data.Name}
      </p>
      <p style={{ flex: 0.8 }} className="text_3_m">
        {data.Phone || 'Trống'}
      </p>
      <p style={{ flex: 1.3 }} className="text_3_m">
        {data.Email || 'Trống'}
      </p>
      <p style={{ flex: 1.3 }} className="text_3_m">
        {data.Point || 0} Điểm
      </p>
      <p style={{ flex: 0.8 }} className="text_3_m">
        {user_role}
      </p>
      <Box
        sx={{
          flex: 0.5,
          display: 'flex',
          alignItems: 'center',
          color: 'var(--text)',
          fontWeight: '500',
          gap: 1,
        }}
      >
        <Tooltip title="Chi tiết">
          <div className="icon_listUser flex_center">{svg_eye}</div>
        </Tooltip>
        <Tooltip title="Chỉnh sửa quyền">
          <div className="icon_listUser flex_center">
            <Personnal_Update_User data={data} />
          </div>
        </Tooltip>
        <Tooltip title="Báo cáo tháng">
          <div className="icon_listUser" style={{ marginLeft: 1 }}>
            <ReportPopup status={data.sendEmail} tasks={tasks} user={data} />
          </div>
        </Tooltip>
      </Box>

      <style jsx>{`
        .icon_listUser {
          width: 35px;
          height: 35px;
          border-radius: 50%;
          display: flex;
          justify-content: center;
          align-items: center;
        }
        .icon_listUser:hover {
          cursor: pointer;
          background-color: var(--background_1);
        }
        .student-row {
          display: flex;
          padding: 12px 16px;
          background-color: white;
          border-bottom: 1px solid #ccc;
          align-items: center;
        }
        .student-item {
          flex: 1;
          text-align: center;
          font-size: 14px;
          color: var(--text);
        }
        .actions {
          display: flex;
          gap: 8px;
        }
        .view-btn {
          background-color: #2196f3;
          color: white;
        }
        .edit-btn {
          background-color: #ffc107;
          color: white;
        }
        .delete-btn {
          background-color: #f44336;
          color: white;
        }
      `}</style>
    </div>
  );
});

export default function UserList({ data }) {
  const [page, setPage] = useState(1);
  const [searchValue, setSearchValue] = useState('');
  const studentsPerPage = 8;
  const filteredData = useMemo(() => {
    return data.filter((student) =>
      student.Name?.toLowerCase().includes(searchValue.toLowerCase())
    );
  }, [data, searchValue]);
  const indexOfLastStudent = page * studentsPerPage;
  const indexOfFirstStudent = indexOfLastStudent - studentsPerPage;
  const currentStudents = useMemo(() => {
    return filteredData.slice(indexOfFirstStudent, indexOfLastStudent);
  }, [filteredData, indexOfFirstStudent, indexOfLastStudent]);
  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };
  const handleSearchChange = (e) => {
    setSearchValue(e.target.value);
    setPage(1);
  };

  return (
    <div className="user-list">
      <div className="actions">
        <Personnel_create />
        <input
          className="search-input"
          placeholder="Tìm kiếm theo tên nhân viên"
          value={searchValue}
          onChange={handleSearchChange}
        />
      </div>

      <div className="table-header">
        <p style={{ flex: 0.3 }}></p>
        <p className="text_3" style={{ flex: 1, color: 'white', padding: '6px' }}>
          Họ và Tên
        </p>
        <p className="text_3" style={{ flex: 0.8, color: 'white', padding: '6px' }}>
          Liên Hệ
        </p>
        <p className="text_3" style={{ flex: 1.3, color: 'white', padding: '6px' }}>
          Email
        </p>
        <p className="text_3" style={{ flex: 1.3, color: 'white', padding: '6px' }}>
          Điểm đánh giá công việc
        </p>
        <p className="text_3" style={{ flex: 0.8, color: 'white', padding: '6px' }}>
          Quyền
        </p>
        <p className="text_3" style={{ flex: 0.5, color: 'white', padding: '6px' }}>
          Hành Động
        </p>
      </div>

      {currentStudents.map((student, index) => (
        <StudentRow key={index} data={student} />
      ))}

      <div className="pagination">
        <Pagination
          count={Math.ceil(filteredData.length / studentsPerPage)}
          page={page}
          onChange={handleChangePage}
          color="primary"
        />
      </div>

      <style jsx>{`
        .user-list {
          padding: 16px;
          background-color: white;
          box-shadow: var(--box);
          border-radius: 8px;
        }

        .actions {
          display: flex;
          gap: 8px;
          margin-bottom: 16px;
        }

        .search-input {
          margin-left: auto;
          padding: 6px 12px;
          font-size: 14px;
          border: 1px solid #ccc;
          border-radius: 4px;
          width: 300px;
        }

        .table-header {
          display: flex;
          background-color: var(--main);
          color: white;
          padding: 8px 16px;
          border-radius: 4px;
        }

        .header-item {
          flex: 1;
          text-align: center;
          font-weight: bold;
        }

        .pagination {
          margin-top: 16px;
          display: flex;
          justify-content: center;
        }
      `}</style>
    </div>
  );
}


