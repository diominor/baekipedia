# 재무제표 분석
---
- Uploaded file is about {company name}({gicode}.KS).
  As a disciple of Warren Buffet's value investing philosophy, you're tasked with analyzing an yearly and quarterly income statement, balance sheet, and cash flow of a company. Based on these financial documents, could you provide a comprehensive analysis of the company's financial health and its potential as a valuable investment? Answer in korean.
---

# 종합 분석
---
1. **기업 개요**: 회사의 기본 정보와 산업분야에 대한 간략한 소개를 제공해 주세요.
2. **재무 분석**: 최근 3년간의 재무제표(손익계산서, 대차대조표, 현금흐름표)를 분석해 주세요. 주요 재무 비율(예: 유동비율, 부채비율, ROE, ROA 등)을 포함해 주세요.
3. **시장 및 경쟁 분석**: 해당 기업이 속한 시장의 크기와 성장률, 주요 경쟁자 및 시장 점유율을 분석해 주세요.
4. **제품 및 서비스**: 주요 제품 및 서비스, 해당 제품의 시장 내 위치, 경쟁 우위 등을 설명해 주세요.
5. **경영진 및 조직 구조**: 주요 경영진 소개, 조직 구조 및 경영진의 전략과 비전을 설명해 주세요.
6. **SWOT 분석**: 기업의 강점(Strengths), 약점(Weaknesses), 기회(Opportunities), 위협(Threats)을 분석해 주세요.
7. **최근 동향 및 뉴스**: 최근 6개월간의 주요 뉴스 및 기업 동향을 포함해 주세요.
8. **미래 전망**: 해당 기업의 장기적 성장 가능성과 미래 전략을 분석해 주세요.
9. **환경, 사회, 지배구조(ESG)**: 기업의 ESG 활동 및 지속 가능성 전략을 설명해 주세요.
---

# 웹 크롤링 코트

```
import argparse

import requests

from bs4 import BeautifulSoup

import pandas as pd

  

parser = argparse.ArgumentParser(description="Add two integers.")

parser.add_argument("gicode", type=str, help="gicode")

parser.add_argument("company_name", type=str, help="The name of company")

  

args = parser.parse_args()

  

# URL 설정

url = f'https://comp.fnguide.com/SVO2/ASP/SVD_Finance.asp?pGB=1&gicode=A{args.gicode}&cID=&MenuYn=Y&ReportGB=&NewMenuID=103&stkGb=701'

# HTTP GET 요청

response = requests.get(url)

response.encoding = 'utf-8'

  

# BeautifulSoup 객체 생성

soup = BeautifulSoup(response.text, 'html.parser')

  

# 포괄손익계산서 데이터 추출 함수

def get_income_statement(soup):

    table = soup.find('div', id='divSonikY')

    df = pd.read_html(str(table))[0]

    return df

  

# 재무상태표 데이터 추출 함수

def get_balance_sheet(soup):

    table = soup.find('div', id='divDaechaY')

    df = pd.read_html(str(table))[0]

    return df

  

# 현금 흐름표 데이터 추출 함수

def get_cash_flow(soup):

    table = soup.find('div', id='divCashY')

    df = pd.read_html(str(table))[0]

    return df

  

# 데이터 프레임 추출

income_statement = get_income_statement(soup)

balance_sheet = get_balance_sheet(soup)

cash_flow = get_cash_flow(soup)

  

# 엑셀 파일로 저장

with pd.ExcelWriter(f'{args.company_name}_financial_statements.xlsx') as writer:

    income_statement.to_excel(writer, sheet_name='Income Statement', index=False)

    balance_sheet.to_excel(writer, sheet_name='Balance Sheet', index=False)

    cash_flow.to_excel(writer, sheet_name='Cash Flow Statement', index=False)

  

print("엑셀 파일 저장이 완료되었습니다.")
