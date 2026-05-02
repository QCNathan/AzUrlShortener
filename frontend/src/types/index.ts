export interface ShortUrlEntity {
  PartitionKey: string;
  RowKey: string;
  Url: string;
  Title: string;
  ShortUrl: string;
  Clicks: number;
  IsArchived: boolean | null;
  Timestamp: string;
}

export interface ShortRequest {
  Url: string;
  Title?: string;
  Vanity?: string;
}

export interface ShortResponse {
  ShortUrl: string;
  LongUrl: string;
  Title: string;
}

export interface ListResponse {
  UrlList: ShortUrlEntity[];
}

export interface ClickDate {
  DateClicked: string;
  Count: number;
}

export interface ClickDateList {
  Items: ClickDate[];
  Url: string;
}
