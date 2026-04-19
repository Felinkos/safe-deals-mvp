// frontend/src/components/Stepper.jsx
import { Check } from "lucide-react";

const steps = [
  { key: "CREATED", label: "Создана" },
  { key: "CONFIRMED", label: "Подтверждена" },
  { key: "PAID", label: "Оплачена" },
  { key: "SHIPPED", label: "Отправлена" },
  { key: "RECEIVED", label: "Получена" },
  { key: "BY_RECEIVER_OK", label: "Покупатель подтвердил" },
  { key: "PAYOUT_OK", label: "Выплата продавцу" },
  { key: "COMPLETED", label: "Завершена" },
];

export default function Stepper({ currentStatus }) {
  const currentIndex = steps.findIndex((step) => step.key === currentStatus);
  const isDispute = currentStatus === "DISPUTE";

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-4">
        {steps.map((step, index) => {
          const isCompleted = index < currentIndex;
          const isCurrent = index === currentIndex;
          return (
            <div key={step.key} className="flex-1 text-center">
              <div className="flex items-center justify-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center border-2 
                    ${isCompleted ? "bg-green-500 border-green-500 text-white" : ""}
                    ${isCurrent ? "border-blue-600 bg-white text-blue-600" : "border-gray-300"}`}
                >
                  {isCompleted ? <Check size={18} /> : index + 1}
                </div>
                {index < steps.length - 1 && (
                  <div
                    className={`h-0.5 flex-1 mx-2 ${
                      isCompleted ? "bg-green-500" : "bg-gray-200"
                    }`}
                  />
                )}
              </div>
              <p className="text-xs mt-2 font-medium">{step.label}</p>
            </div>
          );
        })}
      </div>
      {isDispute && (
        <div className="bg-red-100 text-red-700 p-4 rounded-xl text-center font-semibold">
           Сделка в споре
        </div>
      )}
    </div>
  );
}