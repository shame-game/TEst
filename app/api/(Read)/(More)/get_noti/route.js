import connectDB from '@/data/connectDB';
import Postnoti from '@/data/models/postNoti';
import PostProject from '@/data/models/postProject';
import PostUser from '@/data/models/postUser';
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

    const intervalInMinutes = 2; // Khoảng thời gian lệch tối đa (2 phút)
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
      if (doc.frequency === 'day') {
        return isInTimeRange(doc, startTime, endTime);
      }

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
      const sendNotifications = notificationsToSend.map(async (notification) => {
        try {
          let phone = await PostUser.findOne({ _id: notification.userId })
          let mes = 'Đây là 1 văn bản thông báo công việc!'
          let group = await PostProject.findOne({ _id: notification.projectId })
          phone = phone.Phone
          if (group.noti) group = group.noti.id
          else group = '546395528005701301'
          const response = await fetch(`https://script.google.com/macros/s/AKfycbzPgdXD0VkaSV4U4kh2ok1v7Q6b8lpGtIZk1etncSot0a6ISw7SQlZBoYSWsFMGXQA9Yw/exec?phone=${phone}&mes=${mes}&group=${group}`);
          if (!response.ok) { throw new Error(`Lỗi khi gửi thông báo cho userId: ${notification.userId}`) }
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
          data: notificationsToSend,
        },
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
