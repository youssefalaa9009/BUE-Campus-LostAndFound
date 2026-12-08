export type MyItemStatus = "Lost" | "Found";

export type MyItem = {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  status: MyItemStatus;
  step: number;
  note: string;
  stage: "open" | "claimed" | "returned";
  isOwner: boolean;
};
