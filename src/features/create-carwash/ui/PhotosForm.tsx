import { Form, Upload, message } from "antd";
import type { FormItemProps, UploadProps } from "antd";
import { Plus } from "lucide-react";
import { apiRequest } from "../../../shared/api";

type UploadResponse = { url: string };

const normalizeFileList: NonNullable<FormItemProps["getValueFromEvent"]> = (
  event: Parameters<NonNullable<UploadProps["onChange"]>>[0],
) => event.fileList;

const MAX_PHOTOS_COUNT = 10;
const MAX_FILE_SIZE = 2 * 1024 * 1024;

export const PhotosForm = () => {
  const [messageApi, contextHolder] = message.useMessage();

  const beforeUpload: UploadProps["beforeUpload"] = (file) => {
    const isJpgOrPng = ["image/jpeg", "image/png"].includes(file.type);
    if (!isJpgOrPng) {
      messageApi.error("Можно загрузить только изображения JPG или PNG");
      return Upload.LIST_IGNORE;
    }

    if (file.size > MAX_FILE_SIZE) {
      messageApi.error("Размер фотографии не должен превышать 2 МБ");
      return Upload.LIST_IGNORE;
    }

    return false;
  };

  const uploadPhoto = async (file: File): Promise<string> => {
    const body = new FormData();
    body.append("file", file);

    const result = await apiRequest<UploadResponse>("/uploads", {
      method: "POST",
      body,
    });

    return result.url;
  };

  return (
    <>
      {contextHolder}
      <Form.Item
        name="photos"
        valuePropName="fileList"
        getValueFromEvent={normalizeFileList}
        rules={[
          {
            required: true,
            type: "array",
            min: 1,
            message: "Добавьте хотя бы одну фотографию",
          },
        ]}
      >
        <Upload
          listType="picture-card"
          accept=".jpg,.jpeg,.png"
          multiple
          maxCount={MAX_PHOTOS_COUNT}
          beforeUpload={beforeUpload}
        >
          <div className="flex flex-col items-center gap-2">
            <Plus size={20} />
            <span>Добавить фото</span>
          </div>
        </Upload>
      </Form.Item>
    </>
  );
};
