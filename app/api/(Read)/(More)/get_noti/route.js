import connectDB from '@/data/connectDB';
import Postnoti from '@/data/models/postNoti';
import { NextResponse } from 'next/server';

// Lấy giờ hiện tại (giờ Việt Nam)
function getCurrentTimeVN() {
  const nowUTC = new Date();
  return new Date(nowUTC.getTime() + 7 * 60 * 60 * 1000); // UTC+7
}

// Hàm kiểm tra thông báo có nằm trong khoảng thời gian không
function isInTimeRange(doc, startTime, endTime) {
  const [docHours, docMinutes] = doc.time.split(':').map(Number);

  // Tạo một đối tượng Date cho giờ/phút của thông báo
  const docTime = new Date(startTime); // Dùng ngày của startTime
  docTime.setHours(docHours, docMinutes, 0, 0);

  // Kiểm tra nếu docTime nằm trong khoảng thời gian [startTime, endTime]
  return docTime >= startTime && docTime <= endTime;
}

export async function GET() {
  try {
    await connectDB();

    // Lấy thời gian hiện tại (VN)
    const currentTime = getCurrentTimeVN();

    const intervalInMinutes = 2;
    const startTime = new Date(currentTime.getTime() - intervalInMinutes * 60 * 1000);
    const endTime = currentTime;

    // Lấy tất cả thông báo từ cơ sở dữ liệu
    const data = await Postnoti.find({});

    // Nếu không có thông báo, trả về sớm
    if (data.length === 0) {
      return NextResponse.json(
        { air: 2, mes: 'Không có cấu hình thông báo', data: [] },
        { status: 200 }
      );
    }

    // Lọc các thông báo cần gửi
    const notificationsToSend = data.filter((doc) => {
      if (doc.frequency === 'day') { return isInTimeRange(doc, startTime, endTime) }

      if (doc.frequency === 'week') {
        // Gửi hàng tuần => Kiểm tra thêm ngày trong tuần
        const dayMap = {
          sunday: 0,
          monday: 1,
          tuesday: 2,
          wednesday: 3,
          thursday: 4,
          friday: 5,
          saturday: 6,
        };
        const currentDay = startTime.getDay(); // Ngày hiện tại
        const docDay = dayMap[doc.dayOfWeek] ?? -1;

        // Kiểm tra cả ngày trong tuần và thời gian
        return docDay === currentDay && isInTimeRange(doc, startTime, endTime);
      }

      if (doc.frequency === 'month') {
        // Gửi hàng tháng => Kiểm tra thêm ngày trong tháng
        const currentDayOfMonth = startTime.getDate(); // Ngày hiện tại (1-31)
        return (
          doc.dayOfMonth === currentDayOfMonth && isInTimeRange(doc, startTime, endTime)
        );
      }

      return false; // Các tần suất khác => bỏ qua
    });

    if (notificationsToSend.length > 0) {
      // Gọi API gửi thông báo cho từng thông báo cần gửi
      const NOTIFY_API_URL = 'https://example.com/api/sendMessage'; // Thay URL API của bạn

      for (const notification of notificationsToSend) {
        try {
          await fetch(NOTIFY_API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              userId: notification.userId,
              projectId: notification.projectId,
              frequency: notification.frequency,
              message: `Thông báo từ hệ thống!`, // Tùy chỉnh
            }),
          });
        } catch (error) {
          console.error('Lỗi khi gọi NOTIFY_API_URL:', error.message);
        }
      }

      return NextResponse.json(
        { air: 2, mes: 'Đã gửi thông báo cho các lịch đến giờ', data: notificationsToSend },
        { status: 200 }
      );
    }

    // Nếu không có thông báo cần gửi
    return NextResponse.json(
      { air: 2, mes: 'Không có lịch đến giờ gửi thông báo', data: [] },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { air: 0, mes: error.message, data: null },
      { status: error.message === 'Authentication failed' ? 401 : 500 }
    );
  }
}
