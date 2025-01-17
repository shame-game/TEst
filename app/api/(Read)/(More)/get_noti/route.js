import connectDB from '@/data/connectDB';
import Postnoti from '@/data/models/postNoti';
import PostProject from '@/data/models/postProject';
import PostTasks from '@/data/models/postTask';
import PostUser from '@/data/models/postUser';
import { NextResponse } from 'next/server';

// Lấy giờ hiện tại (giờ Việt Nam)
function getCurrentTimeVN() {
  const nowUTC = new Date();
  // Chuyển sang UTC+7
  return new Date(nowUTC.getTime() + 7 * 60 * 60 * 1000);
}

// Hàm kiểm tra doc.time có nằm trong khoảng startTime và endTime (theo phút) hay không
function isInTimeRange(doc, startTime, endTime) {
  // doc.time có dạng "HH:mm"
  const [docHours, docMinutes] = doc.time.split(':').map(Number);

  // Tạo 1 biến docTime có ngày = startTime (hoặc endTime đều được), nhưng giờ/phút = doc.time
  let docTime = new Date(startTime);
  docTime.setHours(docHours, docMinutes, 0, 0);

  // Vì ta đang thao tác ở VN (UTC+7), nên có thể bù trừ thêm lần nữa
  // (tùy cách bạn đang quản lý giờ, có thể bỏ dòng này nếu không cần)
  docTime = new Date(docTime.getTime() + 7 * 60 * 60 * 1000);

  return docTime >= startTime && docTime <= endTime;
}

// Hàm kiểm tra task có nằm trong khoảng thời gian (bị) báo cáo hay không (có overlap hay không)
function isTaskInTimeRange(task, startTime, endTime) {
  const taskStart = new Date(task.startDate);
  const taskEnd = new Date(task.endDate);
  // Task được tính vào báo cáo nếu có giao thoa với [startTime, endTime]
  return taskEnd >= startTime && taskStart <= endTime;
}

/**
 * Hàm lấy về startTime, endTime cho khoảng thời gian báo cáo dựa trên frequency
 * Ví dụ:
 *  - day:   từ 00:00:00 hôm nay đến 23:59:59 hôm nay
 *  - week:  từ thứ Hai (hoặc Chủ nhật) đầu tuần đến Chủ nhật cuối tuần
 *  - month: từ ngày 1 đến cuối tháng
 */
function getTimeRangeForFrequency(frequency, referenceTime) {
  let startTime = new Date(referenceTime);
  let endTime = new Date(referenceTime);

  if (frequency === 'day') {
    // Lấy đầu ngày
    startTime.setHours(0, 0, 0, 0);
    // Lấy cuối ngày
    endTime.setHours(23, 59, 59, 999);
  } else if (frequency === 'week') {
    // Tuỳ chọn coi đầu tuần là Thứ Hai (ở đây minh hoạ)
    // getDay() => 0: Chủ nhật, 1: Thứ Hai, 2: Thứ Ba, ...
    const day = startTime.getDay(); // 0-6
    // Nếu day = 1 => là Thứ Hai, day = 0 => Chủ Nhật
    // Muốn đưa về Thứ Hai => dayOfWeek = (day + 6) % 7
    const diffToMonday = day === 0 ? 6 : (day - 1);
    // Lùi ngày về thứ Hai
    startTime.setDate(startTime.getDate() - diffToMonday);
    startTime.setHours(0, 0, 0, 0);

    // endTime = startTime + 6 ngày (Chủ Nhật)
    endTime = new Date(startTime);
    endTime.setDate(endTime.getDate() + 6);
    endTime.setHours(23, 59, 59, 999);
  } else if (frequency === 'month') {
    // Đầu tháng
    startTime.setDate(1);
    startTime.setHours(0, 0, 0, 0);

    // Cuối tháng => tăng tháng lên 1, setDate(0) để lấy ngày cuối của tháng cũ
    endTime = new Date(startTime);
    endTime.setMonth(endTime.getMonth() + 1);
    endTime.setDate(0);
    endTime.setHours(23, 59, 59, 999);
  }

  return { startTime, endTime };
}

export async function GET() {
  try {
    await connectDB();

    // Lấy thời điểm hiện tại
    const currentTime = getCurrentTimeVN();
    // Khoảng để kiểm tra "đến giờ" (2 phút)
    const intervalInMinutes = 2;
    const startTime = new Date(
      currentTime.getTime() - intervalInMinutes * 60 * 1000
    );
    const endTime = currentTime;

    // Tìm tất cả cấu hình thông báo
    const data = await Postnoti.find({});
    if (data.length === 0) {
      return NextResponse.json(
        { air: 2, mes: 'Không có cấu hình thông báo', data: [] },
        { status: 200 }
      );
    }

    // Lọc ra những thông báo "đến giờ"
    const notificationsToSend = data.filter((doc) => {
      // Kiểm tra tần suất
      if (doc.frequency === 'day') {
        // Tần suất hàng ngày => chỉ kiểm tra giờ
        return isInTimeRange(doc, startTime, endTime);
      }

      if (doc.frequency === 'week') {
        // Tần suất hàng tuần => kiểm tra thêm thứ trong tuần
        const dayMap = {
          sunday: 0,
          monday: 1,
          tuesday: 2,
          wednesday: 3,
          thursday: 4,
          friday: 5,
          saturday: 6,
        };
        const currentDay = startTime.getDay(); // Ngày hiện tại (0-6)
        const docDay = dayMap[doc.dayOfWeek] ?? -1;
        // Kiểm tra cả thứ và giờ
        return docDay === currentDay && isInTimeRange(doc, startTime, endTime);
      }

      if (doc.frequency === 'month') {
        // Tần suất hàng tháng => kiểm tra thêm ngày trong tháng
        const currentDayOfMonth = startTime.getDate(); // (1-31)
        return (
          doc.dayOfMonth === currentDayOfMonth &&
          isInTimeRange(doc, startTime, endTime)
        );
      }

      return false; // Nếu frequency khác day/week/month thì bỏ qua
    });

    // Nếu có thông báo cần gửi
    let g = null;
    if (notificationsToSend.length > 0) {
      // Map qua từng notification để gửi
      const sendNotifications = notificationsToSend.map(async (notification) => {
        try {
          // Lấy user và project
          let user = await PostUser.findOne({ _id: notification.userId });
          let project = await PostProject.findOne({ _id: notification.projectId });
          if (!user || !project) return;

          // Lấy startTime/endTime cho việc tính danh sách task (không phải khoảng 2 phút)
          // Mà là khoảng day/week/month đầy đủ
          const { startTime: freqStart, endTime: freqEnd } = getTimeRangeForFrequency(
            notification.frequency,
            currentTime
          );

          // Lấy tất cả task của user đó, thuộc project đó
          let tasks = await PostTasks.find({
            project: notification.projectId,
            doer: notification.userId,
          });

          // Lọc task trùng với khoảng [freqStart, freqEnd]
          tasks = tasks.filter((task) => isTaskInTimeRange(task, freqStart, freqEnd));
          let sub = 0
          tasks.forEach(t => {
            sub += t.subTask.length
          })
          // Tạo chuỗi báo cáo
          let mes = `[📌 BÁO CÁO CÔNG VIỆC ${notification.frequency === 'day'
            ? 'NGÀY'
            : notification.frequency === 'week'
              ? 'TUẦN'
              : 'THÁNG'
            } 📌]
• Người thực hiện: ${user.Name}
• Tổng số công việc đang thực hiện: ${sub}
`;
          tasks.forEach((task, index) => {
            mes += `\n${index + 1}. ${task.name} (${task.startDate.toISOString().slice(0, 10)} - ${task.endDate
              .toISOString()
              .slice(0, 10)})`;
          });
 
          // Chuẩn bị tham số để gọi API Google Apps Script
          const phone = user.Phone; // Số điện thoại
          const group = project.noti ? project.noti.id : '546395528005701301'; // Id group

          // Gửi request
          const response = await fetch(
            `https://script.google.com/macros/s/AKfycbwESivQKAtpdylkIqW3En5D7G3ImBdxoho-URGu4fttUmDjTpsWwb8sSGzdoX86_VAjmQ/exec?phone=${phone}&mes=${encodeURIComponent(
              mes
            )}&group=${group}`
          );
          if (!response.ok) {
            throw new Error(
              `Lỗi khi gửi thông báo cho userId: ${notification.userId}`
            );
          }
          // Cập nhật biến g (nếu bạn cần kiểm tra)
          g = phone;
        } catch (error) {
          console.error(
            `Lỗi khi gọi NOTIFY_API_URL cho userId: ${notification.userId}, projectId: ${notification.projectId}`,
            error.message
          );
        }
      });

      // Chờ tất cả các thông báo được gửi xong
      await Promise.all(sendNotifications);

      return NextResponse.json(
        {
          air: 2,
          mes: 'Đã gửi thông báo cho các lịch đến giờ',
          data: g,
        },
        { status: 200 }
      );
    }

    // Nếu không có thông báo cần gửi
    return NextResponse.json(
      { air: 2, mes: 'Không có lịch đến giờ gửi thông báo', data: g },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { air: 0, mes: error.message, data: null },
      { status: error.message === 'Authentication failed' ? 401 : 500 }
    );
  }
}
