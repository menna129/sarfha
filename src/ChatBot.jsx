

import { useState } from "react";

export default function ChatBot({ products = [], isAr = true, setCart }) {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);

  const text = {
    welcome: isAr
      ? "أهلاً بيك في صرفها! 👋 أنا مساعدك الذكي. أقدر أساعدك تلاقي المنتجات المناسبة وتوفر في مشترياتك."
      : "Welcome to Sarrafha! 👋 I'm your shopping assistant. I can help you find the right products and save money.",
    placeholder: isAr ? "اكتب سؤالك هنا..." : "Type your question...",
    send: isAr ? "إرسال" : "Send",
    add: isAr ? "أضف للسلة" : "Add to Cart",
    added: isAr ? "تمت إضافة المنتج للسلة بنجاح ✅" : "Product added successfully ✅",
    noProducts: isAr
      ? "مش لاقي منتجات مطابقة لطلبك حاليًا. جرب تسأل عن الأغذية أو الأجهزة."
      : "I couldn't find matching products. Try asking about food or electronics.",
    suggestions: isAr
      ? ["وريني المنتجات", "عايز منتجات رخيصة", "عندكم أغذية؟", "إزاي أطلب؟"]
      : ["Show me products", "Cheap products", "Do you have food?", "How can I order?"],
  };

  const normalize = (value) =>
    String(value || "")
      .toLowerCase()
      .replace(/[أإآ]/g, "ا")
      .replace(/ة/g, "ه")
      .replace(/ى/g, "ي")
      .trim();

  function findProducts(question) {
    const q = normalize(question);
    let results = [...products];

    const foodWords = ["food", "اكل", "اغذيه", "غذاء", "اطعمه"];
    const electronicsWords = [
      "electronics",
      "اجهزه",
      "كهربائيه",
      "الكترونيات",
    ];
    const cheapWords = [
      "cheap",
      "cheap products",
      "رخيص",
      "رخيصه",
      "ارخص",
      "سعر قليل",
    ];

    if (foodWords.some((word) => q.includes(normalize(word)))) {
      results = results.filter((p) =>
        normalize(p.category || "").includes("food")
      );
    } else if (electronicsWords.some((word) => q.includes(normalize(word)))) {
      results = results.filter((p) =>
        normalize(p.category || "").includes("electronics")
      );
    }

    if (cheapWords.some((word) => q.includes(normalize(word)))) {
      results.sort((a, b) => Number(a.price) - Number(b.price));
    }

    if (q.includes("new") || q.includes("جديده") || q.includes("جديد")) {
      results = results.filter((p) =>
        normalize(p.expiry || "").includes("new")
      );
    }

    return results.slice(0, 3);
  }

  function getAnswer(question) {
    const q = normalize(question);

    if (
      q.includes("hello") ||
      q.includes("hi") ||
      q.includes("اهلا") ||
      q.includes("السلام") ||
      q.includes("ازيك")
    ) {
      return {
        message: isAr
          ? "أهلاً بيك! تحب أساعدك تلاقي منتج معين؟ 😊"
          : "Hello! Would you like help finding a product?",
      };
    }

    if (
      q.includes("order") ||
      q.includes("checkout") ||
      q.includes("اطلب") ||
      q.includes("طلب") ||
      q.includes("اشتري")
    ) {
      return {
        message: isAr
          ? "تقدر تختار المنتج وتضيفه للسلة، وبعدها تضغط على السلة وتختار إتمام الطلب."
          : "Choose a product, add it to your cart, then open your cart and select Checkout.",
      };
    }

    if (
      q.includes("thank") ||
      q.includes("شكرا") ||
      q.includes("متشكر")
    ) {
      return {
        message: isAr
          ? "العفو! سعيد إني أقدر أساعدك ❤️"
          : "You're welcome! Happy to help.",
      };
    }

    const found = findProducts(question);

    if (found.length > 0) {
      return {
        message: isAr
          ? "دي بعض المنتجات اللي ممكن تناسبك:"
          : "Here are some products you might like:",
        products: found,
      };
    }

    return {
      message:
        products.length === 0
          ? isAr
            ? "مفيش منتجات متاحة حاليًا."
            : "There are no products available right now."
          : text.noProducts,
    };
  }

  function sendMessage(value = input) {
    const question = value.trim();
    if (!question) return;

    const answer = getAnswer(question);

    setMessages((previous) => [
      ...previous,
      { type: "user", message: question },
      { type: "bot", ...answer },
    ]);

    setInput("");
  }

  function addToCart(product) {
    setCart((currentCart) => {
      const existing = currentCart.find((item) => item.id === product.id);

      if (existing) {
        return currentCart.map((item) =>
          item.id === product.id
            ? { ...item, quantity: (item.quantity || 1) + 1 }
            : item
        );
      }

      return [...currentCart, { ...product, quantity: 1 }];
    });

    setMessages((previous) => [
      ...previous,
      { type: "bot", message: text.added },
    ]);
  }

  return (
    <>
      <style>{`

.sar-chat-button {
  position: fixed;
  bottom: 28px;
  right: 28px;
  width: 70px;
  height: 70px;
  border: 3px solid white;
  border-radius: 50%;
  background: linear-gradient(135deg, #267a52, #103c2d);
  color: white;
  font-size: 30px;
  cursor: pointer;
  z-index: 9998;
  box-shadow: 0 6px 25px rgba(16,60,45,.4);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform .3s ease, box-shadow .3s ease;
  animation: chatPulse 2s infinite;
}

.sar-chat-button:hover {
  transform: scale(1.1);
  box-shadow: 0 8px 30px rgba(16,60,45,.5);
}

.sar-chat-tooltip {
  position: fixed;
  bottom: 108px;
  right: 28px;
  background: #ffffff;
  color: #103c2d;
  padding: 11px 17px;
  border-radius: 20px;
  font-size: 14px;
  font-weight: 700;
  box-shadow: 0 4px 18px rgba(16,60,45,.18);
  border: 1px solid #dce9df;
  z-index: 9997;
  animation: tooltipAppear .4s ease;
  white-space: nowrap;
}

@keyframes tooltipAppear {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes chatPulse {
  0%, 100% {
    box-shadow: 0 6px 25px rgba(16,60,45,.4);
  }
  50% {
    box-shadow: 0 6px 25px rgba(16,60,45,.4),
                0 0 0 10px rgba(38,122,82,.15);
  }
}

        .sar-chat-button:hover {
          transform: translateY(-3px);
          box-shadow: 0 8px 22px rgba(16,60,45,.3);
        }

        .sar-chat-panel {
          position: fixed;
          bottom: 98px;
          right: 25px;
          width: 365px;
          max-width: calc(100vw - 30px);
          height: 510px;
          max-height: calc(100vh - 125px);
          background: #fff;
          border: 1px solid #e7eee8;
          border-radius: 20px;
          box-shadow: 0 12px 40px rgba(20,50,35,.16);
          z-index: 9999;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          direction: inherit;
          color: #173d30;
          font-family: inherit;
        }

        .sar-chat-header {
          background: #f1f6ef;
          color: #173d30;
          padding: 17px 18px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid #e5ede3;
        }

        .sar-chat-brand {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .sar-chat-logo {
          width: 39px;
          height: 39px;
          border-radius: 13px;
          background: #103c2d;
          color: #b5e58a;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 21px;
        }

        .sar-chat-brand strong {
          display: block;
          font-size: 14px;
          font-weight: 750;
        }

        .sar-chat-status {
          font-size: 11px;
          color: #63806b;
          margin-top: 3px;
        }

        .sar-chat-status::before {
          content: "";
          display: inline-block;
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #77bd57;
          margin-inline-end: 5px;
        }

        .sar-chat-close {
          width: 32px;
          height: 32px;
          border: none;
          border-radius: 10px;
          background: #e6eee4;
          color: #315541;
          font-size: 21px;
          cursor: pointer;
        }

        .sar-chat-messages {
          flex: 1;
          padding: 16px;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 13px;
          background: #fff;
        }

        .sar-chat-message {
          padding: 11px 14px;
          border-radius: 15px;
          max-width: 88%;
          font-size: 13px;
          line-height: 1.8;
          overflow-wrap: anywhere;
        }

        .sar-chat-message.bot {
          background: #f1f6ef;
          color: #294b39;
          align-self: flex-start;
          border-bottom-left-radius: 5px;
        }

        .sar-chat-message.user {
          background: #103c2d;
          color: white;
          align-self: flex-end;
          border-bottom-right-radius: 5px;
        }

        .sar-chat-product {
          border: 1px solid #e3ebe0;
          border-radius: 13px;
          padding: 12px;
          margin-top: 10px;
          background: white;
        }

        .sar-chat-product strong {
          display: block;
          color: #173d30;
          font-size: 13px;
          margin-bottom: 6px;
        }

        .sar-chat-product-price {
          color: #277b58;
          font-weight: 750;
          font-size: 14px;
        }

        .sar-chat-product-discount {
          display: inline-block;
          color: #64834f;
          background: #eff6e9;
          border-radius: 20px;
          padding: 3px 8px;
          margin-top: 6px;
          font-size: 11px;
        }

        .sar-chat-product button {
          width: 100%;
          margin-top: 10px;
          padding: 9px;
          border: none;
          border-radius: 9px;
          background: #103c2d;
          color: white;
          font-weight: 650;
          font-family: inherit;
          font-size: 12px;
          cursor: pointer;
          transition: background .2s ease;
        }

        .sar-chat-product button:hover {
          background: #20583f;
        }

        .sar-chat-suggestions {
          display: flex;
          gap: 7px;
          flex-wrap: wrap;
          padding: 10px 14px;
          background: white;
        }

        .sar-chat-suggestions button {
          border: 1px solid #dce8d8;
          background: #fff;
          color: #315a40;
          padding: 7px 10px;
          border-radius: 20px;
          font-family: inherit;
          font-size: 11px;
          cursor: pointer;
          transition: all .2s ease;
        }

        .sar-chat-suggestions button:hover {
          background: #f0f6ed;
          border-color: #9cbd8e;
        }

        .sar-chat-input {
          display: flex;
          gap: 8px;
          padding: 12px;
          border-top: 1px solid #edf0ec;
          background: white;
        }

        .sar-chat-input input {
          flex: 1;
          min-width: 0;
          border: 1px solid #dce5dc;
          border-radius: 11px;
          padding: 11px 13px;
          outline: none;
          font-family: inherit;
          font-size: 12px;
          color: #173d30;
          background: #fafcf9;
        }

        .sar-chat-input input:focus {
          border-color: #6e9e75;
          background: white;
        }

        .sar-chat-input button {
          border: none;
          border-radius: 10px;
          padding: 0 15px;
          background: #103c2d;
          color: white;
          font-family: inherit;
          font-weight: 650;
          font-size: 12px;
          cursor: pointer;
        }

        .sar-chat-input button:hover {
          background: #20583f;
        }

        @media (max-width: 480px) {
          .sar-chat-panel {
            right: 15px;
            bottom: 85px;
            width: calc(100vw - 30px);
            height: min(510px, calc(100vh - 110px));
          }

          .sar-chat-button {
            right: 16px;
            bottom: 16px;
            width: 55px;
            height: 55px;

            .sar-chat-tooltip {
  right: 16px;
  bottom: 82px;
  font-size: 12px;
  padding: 9px 14px;
}
          }
        }
      `}</style>
{!isOpen && (
  <div className="sar-chat-tooltip">
    {isAr ? "محتاج مساعدة؟ 👋" : "Need help? 👋"}
  </div>
)}
      <button
        className="sar-chat-button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label={isOpen ? "Close chat" : "Open Sarrafha chatbot"}
      >
        {isOpen ? (
  "×"
) : (
  <svg
    width="28"
    height="28"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 8.4 8.4 0 0 1-4-.9L3 21l1.9-5.5a8.4 8.4 0 0 1-.9-4A8.5 8.5 0 0 1 12.5 3h.5a8.5 8.5 0 0 1 8 8v.5Z" />
  </svg>
)}
      </button>

      {isOpen && (
        <div className="sar-chat-panel">
          <div className="sar-chat-header">
            <div className="sar-chat-brand">
              <div className="sar-chat-logo">♻</div>
              <div>
                <strong>Sarrafha Assistant</strong>
                <div className="sar-chat-status">
                  {isAr ? "مساعد صرفها" : "Shopping assistant"}
                </div>
              </div>
            </div>

            <button
              className="sar-chat-close"
              onClick={() => setIsOpen(false)}
              aria-label="Close chat"
            >
              ×
            </button>
          </div>

          <div className="sar-chat-messages">
            <div className="sar-chat-message bot">{text.welcome}</div>

            {messages.map((msg, index) => (
              <div
                key={index}
                className={`sar-chat-message ${msg.type}`}
              >
                {msg.message}

                {msg.products?.map((product) => (
                  <div className="sar-chat-product" key={product.id}>
                    <strong>
                      {isAr ? product.ar || product.name : product.name}
                    </strong>

                    <div className="sar-chat-product-price">
                      {product.price} {isAr ? "جنيه" : "EGP"}
                    </div>

                    {product.discount && (
                      <span className="sar-chat-product-discount">
                        {isAr ? "خصم " : "Discount "}
                        {product.discount}
                      </span>
                    )}

                    <button onClick={() => addToCart(product)}>
                      {text.add}
                    </button>
                  </div>
                ))}
              </div>
            ))}
          </div>

          {messages.length === 0 && (
            <div className="sar-chat-suggestions">
              {text.suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  onClick={() => sendMessage(suggestion)}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          )}

          <div className="sar-chat-input">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") sendMessage();
              }}
              placeholder={text.placeholder}
            />

            <button onClick={() => sendMessage()}>{text.send}</button>
          </div>
        </div>
      )}
    </>
  );
}
