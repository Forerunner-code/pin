"""生成商业计划书 .docx 文件"""

from docx import Document
from docx.shared import Inches, Pt, Cm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.style import WD_STYLE_TYPE

doc = Document()

# ─── 页面设置 ───
for section in doc.sections:
    section.top_margin = Cm(2.54)
    section.bottom_margin = Cm(2.54)
    section.left_margin = Cm(3.18)
    section.right_margin = Cm(3.18)

style = doc.styles['Normal']
font = style.font
font.name = '宋体'
font.size = Pt(12)

# ─── 辅助函数 ───
def add_title(text):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p.add_run(text)
    run.font.size = Pt(22)
    run.font.bold = True
    run.font.name = '黑体'

def add_heading1(text):
    p = doc.add_paragraph()
    run = p.add_run(text)
    run.font.size = Pt(16)
    run.font.bold = True
    run.font.name = '黑体'
    p.paragraph_format.space_before = Pt(18)
    p.paragraph_format.space_after = Pt(6)

def add_heading2(text):
    p = doc.add_paragraph()
    run = p.add_run(text)
    run.font.size = Pt(14)
    run.font.bold = True
    run.font.name = '黑体'
    p.paragraph_format.space_before = Pt(12)
    p.paragraph_format.space_after = Pt(4)

def add_heading3(text):
    p = doc.add_paragraph()
    run = p.add_run(text)
    run.font.size = Pt(12)
    run.font.bold = True
    run.font.name = '黑体'
    p.paragraph_format.space_before = Pt(8)
    p.paragraph_format.space_after = Pt(2)

def add_body(text):
    p = doc.add_paragraph()
    p.paragraph_format.first_line_indent = Pt(24)
    p.paragraph_format.line_spacing = 1.5
    run = p.add_run(text)
    run.font.size = Pt(12)
    run.font.name = '宋体'

def add_bullet(text):
    p = doc.add_paragraph()
    p.paragraph_format.left_indent = Cm(0.75)
    p.paragraph_format.line_spacing = 1.5
    run = p.add_run(f'• {text}')
    run.font.size = Pt(12)
    run.font.name = '宋体'

# ======================================================================
# 封面
# ======================================================================
for _ in range(6):
    doc.add_paragraph()

add_title('基于LLM Agent的简历优化与模拟面试系统')
doc.add_paragraph()
p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
run = p.add_run('——"Agent聘" 商业计划书')
run.font.size = Pt(16)
run.font.name = '黑体'
run.font.color.rgb = RGBColor(0x33, 0x33, 0x33)

for _ in range(6):
    doc.add_paragraph()

p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
run = p.add_run('团队：______')
run.font.size = Pt(14)
run.font.name = '宋体'

doc.add_page_break()

# ======================================================================
# 一、项目概述
# ======================================================================
add_heading1('一、项目概述')

add_heading2('1.1 项目简介')

add_body(
    '本项目"Agent聘"是一款面向大学生求职群体的AI智能训练工具，基于大语言模型（LLM）多智能体（Multi-Agent）架构，'
    '提供"简历智能诊断与优化"和"AI模拟面试"两大核心功能。用户上传简历后，简历诊断Agent自动分析简历中的格式、内容、'
    '结构问题并直接输出优化版简历；用户输入目标岗位JD后，面试出题Agent实时生成个性化面试题目，面试评分Agent对用户的作答'
    '进行逐题打分和详细反馈。系统采用React+FastAPI技术栈，接入了DeepSeek等主流大模型，以Web应用形态为大学生提供'
    '"诊断—优化—模拟—反馈"的一站式求职能力训练闭环，帮助用户低成本、高效率地提升求职竞争力。'
)

add_heading2('1.2 时代背景与需求痛点')

add_heading3('时代背景')
add_body(
    '2026年全国高校毕业生规模持续突破1200万人，就业市场竞争日益激烈。与此同时，AI大模型技术在过去两年经历了跨越式发展，'
    '以DeepSeek、GPT-4o为代表的LLM在文本生成、语义理解、逻辑推理等方面已达到或接近人类专家水平，且推理成本大幅下降，'
    '使得面向C端用户的高频AI服务在单位经济模型上首次具备了可行性。2025年起，教育部多次发文推动AI赋能教育，"人工智能+'
    '就业服务"被明确列为重点发展方向。'
)

add_heading3('需求痛点')
add_body('通过对高校学生的广泛调研，当前大学生求职过程中存在以下核心痛点：')

add_bullet('简历质量堪忧：大多数学生缺乏专业的简历撰写指导，简历中存在格式混乱、缺乏数据量化、未使用STAR法则等问题，难以在HR初筛中脱颖而出。')
add_bullet('面试经验匮乏：学生普遍缺乏真实面试场景的历练，面对未知的面试题目容易紧张，回答缺乏逻辑性和深度。')
add_bullet('个性化指导缺失：高校就业指导中心资源有限，通常只能提供通用性建议，难以针对每个学生的简历和求职方向提供一对一辅导。')
add_bullet('试错成本高昂：真实面试失败的代价极高——错过心仪岗位、耗费大量时间精力，而学生往往只有在多次失败后才能总结经验。')

add_body(
    '基于以上痛点，市场亟需一款能够稳定、实时、智能地为大学生提供个性化简历优化和模拟面试训练的AI工具，'
    '帮助学生在真正踏入面试场前，就完成充分的"练兵"。本项目正是瞄准这一市场空白。'
)

# ======================================================================
# 二、市场分析
# ======================================================================
add_heading1('二、市场分析')

add_heading2('2.1 市场概况')

add_body(
    '以下关键数据勾勒出本项目的市场空间：'
)

add_bullet('2026届全国高校毕业生规模约为1250万人，加上往届未就业群体，求职总人数超过1500万。')
add_bullet('在线招聘市场规模持续增长，2025年中国网络招聘市场规模达197亿元，同比增长约15%。')
add_bullet('AI+教育赛道持续升温，2025年中国AI教育市场规模超过500亿元，年均复合增长率超过30%。')
add_bullet('简历优化/面试辅导是求职刚需，市面上相关付费服务（简历修改、模拟面试）客单价在200-2000元不等，但主要依赖人工服务，供给严重不足。')
add_bullet('ChatGPT/DeepSeek等AI工具在学生群体中的渗透率已超过60%，大学生对AI产品接受度极高。')

add_body(
    '综合来看，超1500万的求职人群、高度内卷的就业市场、学生对AI工具的高接受度，共同构成了本项目的巨大市场空间。'
    '相较于传统人工简历修改服务的高成本、低效率，AI驱动的自动化解决方案有望以极低边际成本覆盖海量用户。'
)

add_heading2('2.2 目标用户群体')

add_body('本项目的目标用户画像分为三个层次：')

add_bullet('核心用户群——应届高校毕业生（约1250万人/年）：面临首次求职，简历经验为零，面试经历匮乏，是需求最旺盛、使用频次最高的群体。')
add_bullet('扩展用户群——大三/研二在校生（约800万人）：即将进入求职季，需要提前准备简历和面试能力，有强烈的"提前练兵"需求。')
add_bullet('潜力用户群——职场1-3年新人：准备跳槽或转换赛道，需要针对新岗位JD优化简历并模拟目标岗位面试。')

add_heading2('2.3 市场前景')

add_body(
    '政策层面，"人工智能+"行动持续推进，教育部明确支持AI技术在就业服务领域的应用，本项目具备明确的政策红利。'
    '消费层面，2018-2026届高校毕业生经历了从"工具书求职"到"在线招聘平台求职"再到"AI辅助求职"的三级跳，'
    '用户对AI辅助求职的付费意愿已得到市场验证（如超级简历、职徒简历等AI简历工具的付费用户持续增长）。'
    '技术层面，LLM推理成本的持续下降（DeepSeek V3的API价格已降至每百万token 1-2元人民币），'
    '使得高频、高质量的AI面试模拟服务在商业上具备可持续性。'
)

add_body(
    '全球在线招聘市场2025年约为320亿美元，中国AI+就业服务市场尚处于蓝海阶段，'
    '目前以信息撮合型平台（BOSS直聘、猎聘等）为主，缺乏面向C端求职者的AI能力训练工具，本项目定位精准，市场空窗期明确。'
)

# ======================================================================
# 三、产品功能与创新
# ======================================================================
add_heading1('三、产品功能与创新')

add_heading2('3.1 AI简历诊断与优化')

add_heading3('3.1.1 简历文件解析')
add_body(
    '用户上传PDF或Word格式的简历文件，系统自动解析提取文本内容。支持多种文件格式和多页简历，'
    '基于PyPDF和python-docx实现高准确率的文本提取。'
)

add_heading3('3.1.2 AI简历诊断Agent')
add_body(
    '简历诊断Agent以资深HR的视角，对简历进行多维度深度分析：'
)
add_bullet('格式规范：评估排版清晰度、字体统一性、层级分明度。')
add_bullet('内容质量：检查是否使用STAR法则（情境-任务-行动-结果）、是否包含数据量化、语言是否精炼。')
add_bullet('结构完整性：评估教育经历、实习/项目经历、技能证书、获奖情况等模块的完整性。')
add_bullet('专业性与针对性：评估措辞是否专业、关键词是否突出。')

add_body(
    'Agent输出结构化的"简历诊断报告"，包含总体评分（百分制）、3-5条具体优点、3-5条问题点，'
    '并直接生成一份完整的优化版简历，将所有建议落实到具体行文中。'
)

add_heading3('3.1.3 PDF导出')
add_body(
    '优化后的简历支持一键导出为排版精美的PDF文件，可直接用于投递。系统自动处理中文字体嵌入、'
    '段落排版和页边距设置，确保导出文件在各类平台上均可正常查看和打印。'
)

add_heading2('3.2 AI模拟面试')

add_heading3('3.2.1 岗位JD解析')
add_body(
    '用户可通过粘贴文本或上传JD文件两种方式输入目标岗位描述。'
    '系统自动解析JD中的关键信息：岗位名称、技术要求（硬技能）、行为要求（软技能）、'
    '经验要求等，作为后续出题的基础。'
)

add_heading3('3.2.2 面试出题Agent')
add_body(
    '面试出题Agent结合用户输入的岗位JD和可选的简历信息，实时生成个性化面试题目。题目按三类均衡分配：'
)
add_bullet('技术题（约50%）：针对JD中的具体技能要求设计，考察专业深度和实战经验。')
add_bullet('行为题（约30%）：基于STAR法则，考察团队协作、问题解决、领导力等软技能。')
add_bullet('综合题（约20%）：考察行业认知、职业规划、逻辑思维。')

add_body(
    '用户可自选题量（3-15道），所有题目一次性展示，含题目类型标签和考察点说明，帮助用户理解每道题的评判维度。'
)

add_heading3('3.2.3 面试评分Agent')
add_body(
    '用户完成全部作答后，面试评分Agent对每道题进行1-10分制打分，输出逐题点评（含优点、不足、改进建议），'
    '并给出综合总评（含总分、平均分、表现等级、整体评价和针对性提升建议）。'
    '评分标准参考企业面试真实评估维度，确保反馈的专业性和可操作性。'
)

add_heading2('3.3 核心创新点')

add_heading3('3.3.1 多智能体（Multi-Agent）协同架构')
add_body(
    '区别于市面上的单一Prompt调用型AI工具，本项目采用真正的多智能体架构：'
    '简历诊断Agent、面试出题Agent、面试评分Agent各司其职、独立运行，每个Agent拥有独立的系统Prompt、'
    '独立的输出Schema和独立的调用逻辑。三个Agent通过共享用户输入上下文实现协同，'
    '面试出题Agent可参考简历诊断结果出更精准的追问，面试评分Agent可结合JD要求对回答进行精准评判。'
    '该架构在技术先进性上显著区别于传统的"一问一答"式AI工具。'
)

add_heading3('3.3.2 千人千面的个性化出题')
add_body(
    '面试题目并非从固定题库中抽取，而是由LLM根据用户提供的JD和简历实时动态生成，'
    '确保每一次模拟面试都是量身定制。针对同一份JD，不同的候选人简历会生成不同的追问方向——'
    '简历中项目经历丰富的会深挖细节，技能薄弱处会针对性提问。'
)

add_heading3('3.3.3 "诊断-优化-模拟-反馈"全流程闭环')
add_body(
    '市面上现有产品通常只做单一功能（如仅简历优化或仅题库练习），本项目实现了从简历诊断优化到模拟面试反馈的完整链路。'
    '简历诊断的结果可直接作为面试出题的输入参考，形成能力训练的数据闭环，'
    '用户在一个平台上即可完成求职准备的全部核心环节。'
)

add_heading3('3.3.4 大模型+规则引擎的混合可靠架构')
add_body(
    '借鉴"大模型负责解释，规则引擎负责把关"的设计理念，面试评分的评分维度、'
    '等级判断等关键逻辑由规则引擎约束，大模型负责生成个性化自然语言反馈。'
    '这种设计既保证了大模型输出的丰富性和个性化，又避免了纯AI输出可能出现的评分标准不一致问题。'
)

# ======================================================================
# 四、商业模式
# ======================================================================
add_heading1('四、商业模式')

add_heading2('4.1 竞品差异化分析')

add_body('当前市场中与本项目相关的产品可分为以下几类：')

add_bullet('AI简历工具（超级简历、职徒简历等）：聚焦简历模板和格式美化，缺乏深度内容诊断和模拟面试功能，本质是"格式工具"而非"能力训练工具"。')
add_bullet('在线题库/面试经验平台（牛客网、看准网等）：提供大量面试真题和面经，但题目固定、无法针对个人JD个性化出题，且缺乏AI评分反馈。')
add_bullet('人工求职辅导服务（一对一简历修改、模拟面试等）：效果好但价格高昂（200-2000元/次），供给有限，无法规模化。')
add_bullet('通用AI对话工具（ChatGPT、DeepSeek等）：学生可用来改简历或模拟面试，但缺乏专业化引导（Prompt）、结构化输出和场景化设计，体验不完整。')

add_body(
    '本项目的差异化优势在于：同时覆盖简历和面试两大刚需、AI实时个性化生成、专业化Agent系统设计、'
    '结构化的评分反馈体系、以及极低的使用成本。产品定位在"通用AI工具"和"高价人工服务"之间，'
    '提供"AI驱动的专业化求职能力训练"这一差异化价值。'
)

add_heading2('4.2 商业模式设计')

add_heading3('C端免费增值模式（Freemium）')
add_bullet('基础版（免费）：简历诊断报告 + 基础优化 + 每日3次模拟面试。帮助用户快速体验产品核心价值，降低获客门槛。')
add_bullet('高级版（订阅制，如9.9元/月）：无限制模拟面试、完整AI评分报告、高级简历优化、简历历史版本对比、PDF一键导出。')
add_bullet('单次付费（如2.9元/次）：针对偶尔使用的用户，提供单次完整面试体验+评分报告。')

add_heading3('B端企业合作模式')
add_bullet('高校就业指导中心合作：为高校提供批量账号和就业指导数据看板，按学校规模收取年费。帮助就业指导老师高效服务大量学生。')
add_bullet('招聘平台/猎头机构合作：为求职者提供简历优化和面试准备服务，提升求职成功率，按API调用量或服务费分成的模式合作。')
add_bullet('企业校招赋能：为企业校招环节提供面试题目生成和候选人评估辅助，提高校招效率。')

add_heading2('4.3 市场进入策略')

add_body(
    '第一阶段（种子期）：聚焦校园推广，通过高校就业社团、校园大使、校园BBS/社群进行口碑传播。'
    '利用高校创业比赛、就业讲座等场景获取种子用户。核心指标：用户留存率和NPS。'
)
add_body(
    '第二阶段（增长期）：建立品牌认知，入驻应用商店，投放精准广告（搜索"简历模板""模拟面试"等关键词）。'
    '上线B端高校合作方案，与就业指导中心建立合作关系。'
)
add_body(
    '第三阶段（扩展期）：向职场人群扩展，增加"跳槽面试准备""职业规划"等新场景。'
    '探索B端企业服务收入模式，实现多元变现。'
)

# ======================================================================
# 五、技术实现
# ======================================================================
add_heading1('五、技术实现')

add_heading2('5.1 Multi-Agent系统架构')

add_body(
    '本系统采用"前端-后端-AI"三层架构，核心创新在于服务层的Multi-Agent设计：'
)

add_heading3('架构层次')
add_bullet('前端层（React + TypeScript + Tailwind CSS）：负责用户交互、文件上传、语音录入、Markdown渲染和PDF导出预览。采用Vite构建，支持热更新开发。')
add_bullet('API层（FastAPI + Pydantic）：提供RESTful接口，负责请求路由、参数校验、文件解析和数据格式化。采用异步架构（async/await），支持高并发。')
add_bullet('Agent服务层：三个独立Agent通过统一的LLM服务模块调用DeepSeek API，每个Agent拥有独立的System Prompt和输出约束。')
add_bullet('LLM层（DeepSeek API / 可切换）：提供文本生成、语义理解等AI能力，支持通过配置文件灵活切换底层模型。')

add_heading3('三个Agent详细设计')

add_bullet('简历诊断Agent：System Prompt设定为"资深HR和简历优化专家"，输入为简历原文，输出结构化分析报告（评分+优点+问题点+优化版简历）。Temperature设为0.3，确保分析的一致性和专业性。')
add_bullet('面试出题Agent：System Prompt设定为"资深面试官"，输入为岗位JD+简历（可选）+题量，输出JSON格式的题目列表（含题目类型、考察点）。Temperature设为0.8，确保题目的多样性和创新性。')
add_bullet('面试评分Agent：System Prompt设定为"严格面试评分官"，输入为题目+学生回答+JD，输出逐题评分+详细反馈+综合总评。Temperature设为0.3，确保评分的稳定性和公正性。')

add_heading2('5.2 技术栈与可迁移性')

add_body('系统在技术选型上充分考虑可维护性和可迁移性：')

add_bullet('LLM层可拔插设计：通过config.py统一配置API Key和Base URL，支持DeepSeek、OpenAI、Claude及本地Ollama模型的零代码切换。')
add_bullet('Prompt与代码分离：所有Agent的System Prompt存放在独立的prompts模块中，修改Prompt无需改动业务逻辑代码。')
add_bullet('文件解析服务独立封装：支持PDF/DOCX等多种格式，新增文件格式支持只需扩展解析模块。')
add_bullet('前后端分离：前端通过Proxy访问后端API，便于独立部署和扩展。')

add_heading2('5.3 数据安全与隐私')

add_body(
    '系统采用"用完即走"的设计理念，不存储用户的简历内容和面试记录，所有数据仅存在于当次会话中。'
    'AI处理过程中上传的简历文件在返回结果后立即从服务端清除。'
    '未来如需增加历史记录功能，将采用加密存储和用户授权机制，确保数据安全合规。'
)

# ======================================================================
# 六、风险分析与应对
# ======================================================================
add_heading1('六、风险分析与应对')

add_heading2('6.1 SWOT分析')

add_heading3('优势（Strengths）')
add_bullet('多Agent协同架构在技术先进性和产品差异化上显著优于市面上单一功能的求职工具。')
add_bullet('覆盖"简历诊断-优化-模拟面试-评分反馈"全链路，一站式解决大学生求职核心痛点。')
add_bullet('基于LLM API的实时生成能力，无需维护题库，边际成本极低，易于规模化。')
add_bullet('Web应用形态，无需安装，打开浏览器即用，获取用户成本低。')

add_heading3('劣势（Weaknesses）')
add_bullet('项目处于早期阶段，尚无大规模用户验证和市场认可度。')
add_bullet('LLM输出存在一定的不确定性（幻觉、评分波动），需要在Prompt工程和质量监控上持续投入。')
add_bullet('团队以技术人员为主，在市场推广和商务拓展方面经验不足。')

add_heading3('机会（Opportunities）')
add_bullet('1250万+的高校毕业生规模，就业市场内卷加剧，催生巨大的求职赋能需求。')
add_bullet('LLM API成本持续下降，使得高频AI服务的商业可行性不断增强。')
add_bullet('国家政策持续推动"人工智能+教育"和"AI赋能就业"，本项目具备明确的政策红利。')
add_bullet('现有竞品多为单一功能工具，尚未出现"简历+面试"一站式AI平台，市场存在窗口期。')

add_heading3('威胁（Threats）')
add_bullet('头部招聘平台（BOSS直聘、猎聘等）可能通过内置AI功能形成降维竞争。')
add_bullet('通用AI工具的持续进化（如ChatGPT的简历修改能力）可能侵蚀专业工具的市场空间。')
add_bullet('LLM API服务的不稳定性（如服务中断、价格波动）可能影响产品可靠性。')

add_heading2('6.2 技术风险与应对')

add_heading3('风险一：LLM输出质量不稳定')
add_body(
    '应对措施：通过精细化的Prompt工程约束输出格式和内容边界；对关键输出（如评分维度）采用规则引擎双重校验；'
    '建立用户反馈机制，持续迭代Prompt和模型参数。'
)

add_heading3('风险二：生成内容可能存在偏见或不适当建议')
add_body(
    '应对措施：在System Prompt中加入严格的伦理约束声明，禁止输出任何歧视性、'
    '幻觉性或可能误导用户的建议；评分反馈末尾自动添加免责声明，'
    '明确AI建议仅供参考，最终决策权在用户。'
)

add_heading3('风险三：模型API服务中断')
add_body(
    '应对措施：架构支持多模型切换（DeepSeek、OpenAI、Claude、Ollama），'
    '当主模型不可用时可在配置文件中快速切换至备用模型；'
    '关键展示场景（如答辩演示）可使用预生成的示例数据作为兜底方案。'
)

add_heading2('6.3 法律合规')

add_body(
    '本产品定位为"求职能力训练工具"，不提供职业资格认证或雇佣承诺。'
    '所有AI生成的建议和评分均明确标注为"AI生成，仅供参考"，避免因AI误判而产生的法律风险。'
    '简历数据处理采用最小化原则，使用完毕后立即清除。'
    '未来如涉及用户数据存储，将严格按照《个人信息保护法》和《数据安全法》要求，获取用户明确授权并实施数据加密保护。'
)

# ======================================================================
# 七、团队分工
# ======================================================================
add_heading1('七、团队分工')

add_body('（以下为建议分工，团队成员根据实际情况调整）')

add_table_data = [
    ('角色', '职责'),
    ('项目负责人', '统筹项目规划、进度管理、商业计划书撰写、答辩PPT制作与路演'),
    ('后端开发', 'FastAPI后端架构设计、三大Agent服务开发、LLM API集成、文件解析模块'),
    ('前端开发', 'React前端开发、UI/UX设计、页面交互实现、语音录入模块'),
    ('算法/提示词工程师', '三个Agent的System Prompt设计与调优、输出质量评估、专业知识库构建'),
    ('市场/运营', '用户调研、竞品分析、商业模式设计、推广方案制定、高校合作对接'),
]

table = doc.add_table(rows=len(add_table_data), cols=2)
table.style = 'Light Grid Accent 1'
for i, (role, duty) in enumerate(add_table_data):
    table.rows[i].cells[0].text = role
    table.rows[i].cells[1].text = duty
    # Bold the first column
    for p in table.rows[i].cells[0].paragraphs:
        for r in p.runs:
            r.font.bold = True

doc.add_paragraph()

add_body('团队成员需具备以下核心能力：熟悉Python/JavaScript开发、了解大语言模型基本原理、'
         '有前端开发经验、具备商业分析和市场调研能力。鼓励跨专业组队，'
         '吸纳具备教育学、人力资源管理、市场营销等相关专业背景的成员。')

# ─── 保存 ───
output_path = r'd:\我要用\学习\大三下\创客\Agent聘商业计划书.docx'
doc.save(output_path)
print(f'✅ 商业计划书已生成: {output_path}')
