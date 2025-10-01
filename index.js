import { TelegramBot } from "telegram-bot-ts";

// ======= تنظیمات =======
const TOKEN = "8476998300:AAGY2UnyUcrhm29IBvg8BYyCXgRxy73GvVY";
const CHANNEL_ID = "@alialisend123";
const FINAL_LINK = "https://t.me/azadborojerd";
// ========================

const bot = new TelegramBot({ token: TOKEN });

// ذخیره موقت داده کاربران
const userData = {};

// تابع اصلی Worker
export default {
  async fetch(request) {
    try {
      const update = await request.json();

      // دریافت پیام متنی
      if (update.message) {
        const chatId = update.message.chat.id;
        const userId = update.message.from.id;
        const text = update.message.text;

        if (text === "/start") {
          userData[userId] = {};
          await bot.sendMessage(chatId, "👋 سلام دوست عزیز!\nلطفاً *نام و نام خانوادگی* خودت را وارد کن:", { parse_mode: "Markdown" });
        } else {
          const data = userData[userId] || {};

          if (!data.name) {
            data.name = text;
            userData[userId] = data;
            await bot.sendMessage(chatId, `📌 عالی ${text.split(" ")[0]}! لطفاً شماره موبایل خودت را وارد کن:`);
          } else if (!data.phone) {
            data.phone = text;
            await bot.sendMessage(chatId, "📝 حالا رشته تحصیلی خودت را وارد کن:");
          } else if (!data.field) {
            data.field = text;
            const caption = `👤 نام: ${data.name}\n📞 شماره: ${data.phone}\n🎓 رشته: ${data.field}\nUsername: @${update.message.from.username || "ندارد"}\nChat ID: ${chatId}`;
            await bot.sendMessage(CHANNEL_ID, caption);

            await bot.sendMessage(chatId, "🎉 اطلاعات شما ثبت شد! برای ثبت نهایی روی دکمه زیر کلیک کنید:", {
              reply_markup: {
                inline_keyboard: [[{ text: "✅ ثبت نهایی", callback_data: "final_click" }]]
              }
            });
          }
        }
      }

      // دریافت عکس
      if (update.message && update.message.photo) {
        const chatId = update.message.chat.id;
        const userId = update.message.from.id;
        const photoFileId = update.message.photo.pop().file_id;

        await bot.sendPhoto(CHANNEL_ID, photoFileId, { caption: `🖼️ عکس از ${update.message.from.first_name}` });
        await bot.sendMessage(chatId, "🖼️ عکس شما ارسال شد! حالا روی ثبت نهایی کلیک کنید.", {
          reply_markup: { inline_keyboard: [[{ text: "✅ ثبت نهایی", callback_data: "final_click" }]] }
        });
      }

      // کلیک روی دکمه ثبت نهایی
      if (update.callback_query && update.callback_query.data === "final_click") {
        const chatId = update.callback_query.message.chat.id;
        await bot.sendMessage(chatId, `🙏 ممنون از شما!\n🎓 لینک کانال: ${FINAL_LINK}`);
        delete userData[update.callback_query.from.id];
      }

      return new Response("ok");
    } catch (err) {
      return new Response("error: " + err.toString());
    }
  }
};
